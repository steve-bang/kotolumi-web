/** What an achievement is measured against. */
export type Metric = 'lessons' | 'points' | 'streak' | 'hiraMastered' | 'phase1Lessons';

export interface AchievementDef {
  id: 'firstLesson' | 'points100' | 'streak3' | 'streak7' | 'hiraMaster' | 'phase1';
  metric: Metric;
  /** Value of the metric at which it unlocks; `null` means "the configured total". */
  target: number | null;
}

/** The catalog. Names and descriptions live in lib/copy/vi.ts under `journey.achievement`. */
export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'firstLesson', metric: 'lessons', target: 1 },
  { id: 'points100', metric: 'points', target: 100 },
  { id: 'streak3', metric: 'streak', target: 3 },
  { id: 'streak7', metric: 'streak', target: 7 },
  { id: 'hiraMaster', metric: 'hiraMastered', target: null },
  { id: 'phase1', metric: 'phase1Lessons', target: null },
];

export interface AchievementStatus {
  id: AchievementDef['id'];
  unlocked: boolean;
  value: number;
  target: number;
}

export function evaluateAchievements(
  values: Record<Metric, number>,
  totals: { hiragana: number; phase1Lessons: number },
): AchievementStatus[] {
  return ACHIEVEMENTS.map((a) => {
    const target =
      a.target ?? (a.metric === 'hiraMastered' ? totals.hiragana : totals.phase1Lessons);
    const value = Math.min(values[a.metric], target);
    return { id: a.id, unlocked: target > 0 && values[a.metric] >= target, value, target };
  });
}
