import { normalizeWeekdays } from './habit';

const BYDAY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const;

export interface IcsInput {
  title: string;
  description: string;
  weekdays: readonly number[];
  /** Minutes after midnight. */
  reminderMinute: number;
  timeZone: string;
  /** First day of the series, `yyyy-MM-dd` in `timeZone`. */
  startDay: string;
  /** Stable id so re-importing updates the event instead of duplicating it. */
  uid: string;
  now: Date;
}

/** Escapes text per RFC 5545 §3.3.11. */
function escapeText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Folds lines longer than 75 octets (RFC 5545 §3.1). */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (new TextEncoder().encode(rest).length > 75) {
    let cut = 75;
    while (new TextEncoder().encode(rest.slice(0, cut)).length > 75) cut--;
    out.push(rest.slice(0, cut));
    rest = ` ${rest.slice(cut)}`;
  }
  out.push(rest);
  return out.join('\r\n');
}

const stamp = (d: Date) =>
  d
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

/** A weekly-repeating calendar event (with a popup alarm) for the learner's study days. */
export function buildIcs(i: IcsInput): string {
  const days = normalizeWeekdays(i.weekdays);
  if (days.length === 0) throw new Error('At least one study weekday is required');
  const hh = String(Math.floor(i.reminderMinute / 60)).padStart(2, '0');
  const mm = String(i.reminderMinute % 60).padStart(2, '0');
  const start = `${i.startDay.replaceAll('-', '')}T${hh}${mm}00`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BoostJuku//Reminder//VI',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${i.uid}`,
    `DTSTAMP:${stamp(i.now)}`,
    `DTSTART;TZID=${i.timeZone}:${start}`,
    'DURATION:PT15M',
    `RRULE:FREQ=WEEKLY;BYDAY=${days.map((d) => BYDAY[d]).join(',')}`,
    `SUMMARY:${escapeText(i.title)}`,
    `DESCRIPTION:${escapeText(i.description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(i.title)}`,
    'TRIGGER:PT0S',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.map(fold).join('\r\n')}\r\n`;
}
