'use client';
import { useEffect, useState } from 'react';
import { getConfig } from '@/lib/config/config-store';
import { CONFIG } from '@/lib/config/keys';
import { getActiveDaysSince } from '@/lib/repo';
import { computeStreak } from '@/lib/streak/compute';
import { shiftDay } from '@/lib/time/local-date';

const WINDOW_DAYS = 60;

/** Current streak including `today` (which was just recorded). null while loading or on failure. */
export function useStreak(uid: string, today: string): number | null {
  const [streak, setStreak] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    getActiveDaysSince(uid, shiftDay(today, -WINDOW_DAYS))
      .then((days) => {
        if (cancelled) return;
        // The day write may not have reached the server yet, so always count today.
        const result = computeStreak(
          [...days, today],
          today,
          getConfig(CONFIG.streakFreezePerWeek),
        );
        setStreak(result.current);
      })
      .catch((e: unknown) => {
        // The streak chip is optional: hide it.
        console.warn('[streak] could not load', e);
      });
    return () => {
      cancelled = true;
    };
  }, [uid, today]);

  return streak;
}
