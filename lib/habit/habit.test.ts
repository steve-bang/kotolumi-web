import { describe, expect, it } from 'vitest';
import {
  daysAway,
  effectiveFreeze,
  formatMinute,
  normalizeWeekdays,
  parseMinute,
  resolveHabit,
  toggleWeekday,
  weekdayOf,
} from './habit';
import { buildIcs } from './ics';

const defaults = { studyWeekdays: [0, 1, 2, 3, 4], reminderMinute: 1230 };

describe('resolveHabit', () => {
  it('should fall back to the configured defaults', () => {
    expect(resolveHabit(undefined, defaults)).toEqual({
      studyWeekdays: [0, 1, 2, 3, 4],
      reminderMinute: 1230,
      inAppReminder: true,
      streakProtection: true,
    });
  });
  it('should keep what the learner chose, including switched-off values', () => {
    const h = resolveHabit(
      { studyWeekdays: [6, 5], reminderMinute: 480, inAppReminder: false, streakProtection: false },
      defaults,
    );
    expect(h).toEqual({
      studyWeekdays: [5, 6],
      reminderMinute: 480,
      inAppReminder: false,
      streakProtection: false,
    });
  });
});

describe('weekdays', () => {
  it('should drop duplicates and out-of-range values', () => {
    expect(normalizeWeekdays([3, 1, 3, 9, -1, 1.5])).toEqual([1, 3]);
  });
  it('should toggle a day on and off', () => {
    expect(toggleWeekday([0, 2], 1)).toEqual([0, 1, 2]);
    expect(toggleWeekday([0, 1, 2], 1)).toEqual([0, 2]);
  });
  it('should number Monday as 0 and Sunday as 6', () => {
    expect(weekdayOf('2026-12-07')).toBe(0); // Monday
    expect(weekdayOf('2026-12-10')).toBe(3); // Thursday
    expect(weekdayOf('2026-12-13')).toBe(6); // Sunday
  });
});

describe('time helpers', () => {
  it('should format and parse minutes after midnight', () => {
    expect(formatMinute(1230)).toBe('20:30');
    expect(formatMinute(5)).toBe('00:05');
    expect(parseMinute('20:30')).toBe(1230);
    expect(parseMinute('7:05')).toBe(425);
    expect(parseMinute('24:00')).toBeNull();
    expect(parseMinute('abc')).toBeNull();
  });
  it('should count days away', () => {
    expect(daysAway('2026-12-05', '2026-12-10')).toBe(5);
    expect(daysAway(undefined, '2026-12-10')).toBeNull();
    expect(daysAway('2026-12-11', '2026-12-10')).toBe(0);
  });
  it('should ignore the freeze allowance when protection is off', () => {
    expect(effectiveFreeze({ streakProtection: true }, 2)).toBe(2);
    expect(effectiveFreeze({ streakProtection: false }, 2)).toBe(0);
  });
});

describe('buildIcs', () => {
  const base = {
    title: 'Học tiếng Nhật, BoostJuku',
    description: 'Đến giờ học rồi',
    weekdays: [0, 2, 4],
    reminderMinute: 1230,
    timeZone: 'Asia/Ho_Chi_Minh',
    startDay: '2026-12-10',
    uid: 'kotolumi-reminder@kotolumi',
    now: new Date('2026-12-10T05:00:00Z'),
  };
  it('should repeat weekly on the chosen days at the chosen local time', () => {
    const ics = buildIcs(base);
    expect(ics).toContain('DTSTART;TZID=Asia/Ho_Chi_Minh:20261210T203000');
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
    expect(ics).toContain('DTSTAMP:20261210T050000Z');
    expect(ics).toContain('BEGIN:VALARM');
  });
  it('should escape text, use CRLF and fold long lines', () => {
    const ics = buildIcs({ ...base, description: `${'dài '.repeat(40)}; xong` });
    expect(ics).toContain('SUMMARY:Học tiếng Nhật\\, BoostJuku');
    expect(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics.replaceAll('\r\n', '')).not.toContain('\n');
  });
  it('should refuse to build a calendar without study days', () => {
    expect(() => buildIcs({ ...base, weekdays: [] })).toThrow();
  });
});

import { localMinuteOfDay, msUntilReminder } from './reminder-timer';

describe('reminder timer', () => {
  const tz = 'Asia/Ho_Chi_Minh'; // UTC+7
  const weekdays = [0, 1, 2, 3, 4];
  it('should read the minute of day on the learner clock', () => {
    expect(localMinuteOfDay(new Date('2026-12-10T13:00:00Z'), tz)).toBe(20 * 60);
    expect(localMinuteOfDay(new Date('2026-12-10T17:30:00Z'), tz)).toBe(0 * 60 + 30); // next day, 00:30
  });
  it('should wait until the reminder minute today', () => {
    // Thu 10 Dec, 20:00 local, reminder at 20:30
    expect(msUntilReminder(new Date('2026-12-10T13:00:00Z'), tz, 1230, weekdays)).toBe(30 * 60_000);
  });
  it('should account for seconds already elapsed in the current minute', () => {
    expect(msUntilReminder(new Date('2026-12-10T13:00:30Z'), tz, 1230, weekdays)).toBe(
      29.5 * 60_000,
    );
  });
  it('should skip a reminder that has passed', () => {
    expect(msUntilReminder(new Date('2026-12-10T14:00:00Z'), tz, 1230, weekdays)).toBeNull();
  });
  it('should skip days that are not study days', () => {
    // Sat 12 Dec, 20:00 local
    expect(msUntilReminder(new Date('2026-12-12T13:00:00Z'), tz, 1230, weekdays)).toBeNull();
  });
});
