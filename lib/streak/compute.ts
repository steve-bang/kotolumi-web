import { diffDays } from '@/lib/time/local-date';

export interface StreakResult {
  current: number;
  longest: number;
  /** true when today has no activity yet but the streak is still alive */
  atRisk: boolean;
}

/**
 * Pure. `activeDays` are yyyy-MM-dd learning days; `today` is in the learner's time zone.
 * `freezePerWeek` allows that many missed days per rolling 7 days without breaking the streak.
 */
export function computeStreak(
  activeDays: readonly string[],
  today: string,
  freezePerWeek: number,
): StreakResult {
  const days = [...new Set(activeDays)].sort();
  if (days.length === 0) return { current: 0, longest: 0, atRisk: false };

  const run = (end: number) => {
    let count = 1;
    let freezes: number[] = []; // gap-day indices (as day numbers) used, for the weekly cap
    for (let i = end; i > 0; i--) {
      const gap = diffDays(days[i - 1]!, days[i]!) - 1; // missed days between
      if (gap === 0) {
        count++;
        continue;
      }
      const missedStart = diffDays(days[0]!, days[i - 1]!) + 1;
      const used = [...freezes, ...Array.from({ length: gap }, (_, k) => missedStart + k)];
      const recent = used.filter((d) => d > missedStart - 7);
      if (gap > freezePerWeek || recent.length > freezePerWeek) break;
      freezes = used;
      count++;
    }
    return count;
  };

  let longest = 0;
  for (let e = 0; e < days.length; e++) longest = Math.max(longest, run(e));

  const last = days[days.length - 1]!;
  const sinceLast = diffDays(last, today);
  if (sinceLast < 0) return { current: run(days.length - 1), longest, atRisk: false };
  const allowed = sinceLast === 0 ? 0 : sinceLast - 1 <= freezePerWeek ? sinceLast - 1 : Infinity;
  if (allowed === Infinity) return { current: 0, longest, atRisk: false };
  return {
    current: run(days.length - 1),
    longest: Math.max(longest, run(days.length - 1)),
    atRisk: sinceLast > 0,
  };
}
