import { describe, expect, it } from 'vitest';
import {
  attemptsLeft,
  formatCountdown,
  isLocked,
  lockNow,
  NO_LOCK,
  recordFailure,
  remainingMs,
} from './lockout';

const MIN = 60_000;

describe('lockout', () => {
  it('should count failures and lock on the last allowed attempt', () => {
    let s = recordFailure(NO_LOCK, 0, 3, 5 * MIN);
    expect(attemptsLeft(s, 3)).toBe(2);
    expect(isLocked(s, 1)).toBe(false);
    s = recordFailure(s, 10, 3, 5 * MIN);
    s = recordFailure(s, 20, 3, 5 * MIN);
    expect(isLocked(s, 21)).toBe(true);
    expect(remainingMs(s, 20 + 5 * MIN - 1000)).toBe(1000);
    expect(attemptsLeft(s, 3)).toBe(0);
  });
  it('should unlock after the wait and start counting again', () => {
    const locked = recordFailure({ failures: 2, lockedUntil: null }, 0, 3, 5 * MIN);
    const later = 5 * MIN + 1;
    expect(isLocked(locked, later)).toBe(false);
    const next = recordFailure(locked, later, 3, 5 * MIN);
    expect(next.failures).toBe(1);
    expect(next.lockedUntil).toBeNull();
  });
  it('should lock at once when the server rate-limits', () => {
    const s = lockNow(NO_LOCK, 100, 3, 5 * MIN);
    expect(isLocked(s, 101)).toBe(true);
  });
  it('should format the countdown as mm:ss, rounding up', () => {
    expect(formatCountdown(4 * MIN + 52_000)).toBe('04:52');
    expect(formatCountdown(10 * MIN)).toBe('10:00');
    expect(formatCountdown(999)).toBe('00:01');
    expect(formatCountdown(0)).toBe('00:00');
  });
});
