import { weekdayOf } from './habit';
import { toLocalDate } from '@/lib/time/local-date';

/** Minutes after midnight on the learner's clock. */
export function localMinuteOfDay(now: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get('hour') * 60 + get('minute');
}

/**
 * Milliseconds until today's reminder, or null when it is not coming today (already past, or
 * today is not a study day). The check uses the learner's own clock and time zone.
 */
export function msUntilReminder(
  now: Date,
  timeZone: string,
  reminderMinute: number,
  weekdays: readonly number[],
): number | null {
  if (!weekdays.includes(weekdayOf(toLocalDate(now, timeZone)))) return null;
  const secondsIntoMinute = now.getSeconds() + now.getMilliseconds() / 1000;
  const wait =
    (reminderMinute - localMinuteOfDay(now, timeZone)) * 60_000 - secondsIntoMinute * 1000;
  return wait > 0 ? Math.round(wait) : null;
}
