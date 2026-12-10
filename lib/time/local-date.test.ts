import { describe, expect, it } from 'vitest';
import { diffDays, shiftDay, toLocalDate } from './local-date';

describe('local-date', () => {
  it('should use the learner time zone for the learning day', () => {
    const now = new Date('2026-12-10T18:30:00Z'); // 01:30 on 11 Dec in Vietnam
    expect(toLocalDate(now, 'Asia/Ho_Chi_Minh')).toBe('2026-12-11');
    expect(toLocalDate(now, 'UTC')).toBe('2026-12-10');
  });
  it('should compute day difference across month boundary', () => {
    expect(diffDays('2026-11-30', '2026-12-02')).toBe(2);
  });
  it('should shift a day across month and year boundaries', () => {
    expect(shiftDay('2026-12-10', -60)).toBe('2026-10-11');
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01');
  });
});
