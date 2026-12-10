/** Study habit: which weekdays, when to remind, and the two in-app switches. */
export interface Habit {
  /** Weekdays the learner plans to study, Monday = 0 … Sunday = 6. */
  studyWeekdays: number[];
  /** Reminder time as minutes after midnight, in the learner's time zone. */
  reminderMinute: number;
  /** Show a reminder on Home when nothing was studied today. */
  inAppReminder: boolean;
  /** Let a missed day be forgiven (the weekly allowance comes from Remote Config). */
  streakProtection: boolean;
}

export interface HabitDefaults {
  studyWeekdays: readonly number[];
  reminderMinute: number;
}

/** Stored habit (every field optional) merged over the configured defaults. */
export function resolveHabit(stored: Partial<Habit> | undefined, d: HabitDefaults): Habit {
  return {
    studyWeekdays: normalizeWeekdays(stored?.studyWeekdays ?? d.studyWeekdays),
    reminderMinute: stored?.reminderMinute ?? d.reminderMinute,
    inAppReminder: stored?.inAppReminder ?? true,
    streakProtection: stored?.streakProtection ?? true,
  };
}

/** Sorted, unique, 0–6 only. */
export function normalizeWeekdays(days: readonly number[]): number[] {
  return [...new Set(days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort(
    (a, b) => a - b,
  );
}

export function toggleWeekday(days: readonly number[], day: number): number[] {
  return normalizeWeekdays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day]);
}

/** Monday = 0 … Sunday = 6 for a `yyyy-MM-dd` date. */
export function weekdayOf(day: string): number {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

/** Free streak days: the configured allowance, or none when protection is switched off. */
export function effectiveFreeze(habit: Pick<Habit, 'streakProtection'>, perWeek: number): number {
  return habit.streakProtection ? perWeek : 0;
}

export function formatMinute(minute: number): string {
  const m = ((Math.round(minute) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** Parses "HH:mm" into minutes after midnight; null when it is not a valid time. */
export function parseMinute(text: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h < 24 && m < 60 ? h * 60 + m : null;
}

/** Whole days between the last study day and today (null when never studied). */
export function daysAway(lastStudyDay: string | undefined, today: string): number | null {
  if (!lastStudyDay) return null;
  const ms = Date.parse(`${today}T00:00:00Z`) - Date.parse(`${lastStudyDay}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000));
}
