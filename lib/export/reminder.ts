import { diffDays } from '@/lib/time/local-date';

export interface ReminderInput {
  /** 0 = off. */
  everyDays: number;
  /** Learning day (yyyy-MM-dd) of the last saved backup, or null if never. */
  lastBackupDay: string | null;
  /** Learning day the learner started (onboarding), used while there has been no backup. */
  sinceDay: string | null;
  today: string;
  /** Nothing worth saving yet means nothing to remind about. */
  hasProgress: boolean;
}

/** Days since the last backup (or since starting) when a reminder is due; otherwise null. Pure. */
export function backupReminderDays(i: ReminderInput): number | null {
  if (i.everyDays <= 0 || !i.hasProgress) return null;
  const from = i.lastBackupDay ?? i.sinceDay;
  if (!from) return null;
  const days = diffDays(from, i.today);
  return days >= i.everyDays ? days : null;
}
