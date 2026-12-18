'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useConfig } from '@/lib/config/use-config';
import { CONFIG } from '@/lib/config/keys';
import { listDays } from '@/lib/repo';
import { levelUpBetween } from './levels';

/**
 * Detects a level-up around one lesson, practice or review run. Mount it before the run starts (it
 * reads the total points then) and call `award(points)` once when the run ends. Several levels
 * crossed at once give one result, the highest.
 */
export function useLevelUp(uid: string) {
  const base = useConfig(CONFIG.pointsLevelBase);
  const step = useConfig(CONFIG.pointsLevelStep);
  const total = useRef<number | null>(null);
  const [result, setResult] = useState<{ level: number; points: number } | null>(null);

  useEffect(() => {
    let live = true;
    listDays(uid)
      .then((days) => {
        if (live && total.current === null) {
          total.current = days.reduce((sum, d) => sum + d.points, 0);
        }
      })
      .catch(() => {}); // Without a baseline the celebration is simply skipped.
    return () => {
      live = false;
    };
  }, [uid]);

  const award = useCallback(
    (points: number) => {
      const before = total.current;
      if (before === null || points <= 0) return;
      const after = before + points;
      total.current = after;
      const up = levelUpBetween(before, after, { base, step });
      if (up) setResult({ level: up.to, points: after });
    },
    [base, step],
  );

  const dismiss = useCallback(() => setResult(null), []);
  return { levelUp: result, award, dismiss };
}
