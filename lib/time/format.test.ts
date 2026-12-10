import { describe, expect, it } from 'vitest';
import { formatAgo, formatBytes, formatClock, formatWait } from './format';

const now = new Date('2026-12-10T00:00:00Z');
const after = (h: number) => new Date(now.getTime() + h * 3_600_000);

describe('formatWait', () => {
  it('should say "a few minutes" under an hour, and for the past', () => {
    expect(formatWait(now, after(0.5))).toBe('vài phút');
    expect(formatWait(now, after(-3))).toBe('vài phút');
  });
  it('should round hours up', () => {
    expect(formatWait(now, after(3.2))).toBe('4 giờ');
    expect(formatWait(now, after(23))).toBe('23 giờ');
  });
  it('should switch to days from 24 hours', () => {
    expect(formatWait(now, after(24))).toBe('1 ngày');
    expect(formatWait(now, after(49))).toBe('3 ngày');
  });
});

describe('formatClock', () => {
  it('should format minutes and zero-padded seconds', () => {
    expect(formatClock(222)).toBe('3:42');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(-4)).toBe('0:00');
  });
});

import { startOfLocalDay, weekStartOf } from './local-date';

describe('weekStartOf', () => {
  it('should return the Monday of the week', () => {
    expect(weekStartOf('2026-12-07')).toBe('2026-12-07'); // Monday
    expect(weekStartOf('2026-12-10')).toBe('2026-12-07'); // Thursday
    expect(weekStartOf('2026-12-13')).toBe('2026-12-07'); // Sunday
    expect(weekStartOf('2027-01-01')).toBe('2026-12-28'); // across a year boundary
  });
});

describe('startOfLocalDay', () => {
  it('should be UTC midnight minus the zone offset', () => {
    expect(startOfLocalDay('2026-12-10', 'Asia/Ho_Chi_Minh').toISOString()).toBe(
      '2026-12-09T17:00:00.000Z',
    );
    expect(startOfLocalDay('2026-12-10', 'UTC').toISOString()).toBe('2026-12-10T00:00:00.000Z');
    expect(startOfLocalDay('2026-12-10', 'Asia/Kolkata').toISOString()).toBe(
      '2026-12-09T18:30:00.000Z',
    );
  });
  it('should follow daylight saving time', () => {
    expect(startOfLocalDay('2026-07-01', 'America/New_York').toISOString()).toBe(
      '2026-07-01T04:00:00.000Z',
    );
    expect(startOfLocalDay('2026-12-01', 'America/New_York').toISOString()).toBe(
      '2026-12-01T05:00:00.000Z',
    );
  });
});

describe('formatAgo', () => {
  const at = (minutesAgo: number) => new Date(now.getTime() - minutesAgo * 60_000);
  it('should pick the largest fitting unit', () => {
    expect(formatAgo(at(0), now)).toBe('vừa xong');
    expect(formatAgo(at(2), now)).toBe('2 phút trước');
    expect(formatAgo(at(60), now)).toBe('1 giờ trước');
    expect(formatAgo(at(60 * 23 + 59), now)).toBe('23 giờ trước');
    expect(formatAgo(at(60 * 24 * 12), now)).toBe('12 ngày trước');
  });
  it('should treat a future time as just now', () => {
    expect(formatAgo(after(1), now)).toBe('vừa xong');
  });
});

describe('formatBytes', () => {
  it('should scale from bytes to megabytes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(18 * 1024)).toBe('18 KB');
    expect(formatBytes(1)).toBe('1 B');
    expect(formatBytes(1.5 * 1024 * 1024)).toBe('1.5 MB');
  });
});
