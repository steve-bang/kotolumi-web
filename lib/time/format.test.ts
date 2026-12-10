import { describe, expect, it } from 'vitest';
import { formatClock, formatWait } from './format';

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
