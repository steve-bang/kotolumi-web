import { computeStreak } from '@/lib/streak/compute';
import type { BackupData } from './schema';

export interface BackupSummary {
  lessons: number;
  /** Characters in the top Leitner box. */
  mastered: number;
  points: number;
  streak: number;
}

export interface SummaryOptions {
  /** Items at or above this box count as mastered. */
  topBox: number;
  freezePerWeek: number;
  /** Learning day (yyyy-MM-dd) in the learner's time zone. */
  today: string;
}

/** The four numbers shown on the backup, merge and restore screens. Pure. */
export function summarize(data: BackupData, o: SummaryOptions): BackupSummary {
  const days = Object.entries(data.days);
  const active = days.filter(([, d]) => d.lessons + d.reviews + d.minutes > 0).map(([day]) => day);
  return {
    lessons: Object.values(data.progress).filter((p) => p.completedAt).length,
    mastered: Object.values(data.items).filter((i) => i.box >= o.topBox).length,
    points: days.reduce((sum, [, d]) => sum + d.points, 0),
    streak: computeStreak(active, o.today, o.freezePerWeek).current,
  };
}

/** True when there is nothing worth keeping, so a merge prompt would only be noise. */
export function isEmptyData(data: BackupData): boolean {
  return (
    Object.keys(data.progress).length === 0 &&
    Object.keys(data.items).length === 0 &&
    Object.keys(data.days).length === 0 &&
    Object.keys(data.realLife).length === 0
  );
}
