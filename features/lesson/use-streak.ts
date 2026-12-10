'use client';
import { useEffect, useState } from 'react';
import { getConfig } from '@/lib/config/config-store';
import { CONFIG } from '@/lib/config/keys';
import { getActiveDaysSince } from '@/lib/repo';
import { computeStreak } from '@/lib/streak/compute';
import { shiftDay } from '@/lib/time/local-date';

const WINDOW_DAYS = 60;

/**
 * Current streak. null while loading or on failure.
 * `includeToday`: count today even if its day record has not reached the server yet (true right
 * after finishing a lesson; false on Home, where today may genuinely be empty).
 */
export function useStreak(uid: string, today: string, includeToday = true): number | null {
  const [streak, setStreak] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    getActiveDaysSince(uid, shiftDay(today, -WINDOW_DAYS))
      .then((days) => {
        if (cancelled) return;
        // The day write may not have reached the server yet, so always count today.
        const result = computeStreak(
          includeToday ? [...days, today] : days,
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
  }, [uid, today, includeToday]);

  return streak;
}
