/**
 * Client-side throttle for sign-in attempts. It only softens guessing from this browser and
 * explains the wait to the learner; the real protection is Firebase's own rate limit.
 */
export interface LockState {
  failures: number;
  /** epoch ms until which sign-in is blocked, or null. */
  lockedUntil: number | null;
}

export const NO_LOCK: LockState = { failures: 0, lockedUntil: null };

export function remainingMs(state: LockState, now: number): number {
  return state.lockedUntil === null ? 0 : Math.max(0, state.lockedUntil - now);
}

export function isLocked(state: LockState, now: number): boolean {
  return remainingMs(state, now) > 0;
}

/** Attempts left before the lock, never below 0. */
export function attemptsLeft(state: LockState, maxAttempts: number): number {
  return Math.max(0, maxAttempts - state.failures);
}

export function recordFailure(
  state: LockState,
  now: number,
  maxAttempts: number,
  lockMs: number,
): LockState {
  // A finished lock starts a fresh count.
  const base = state.lockedUntil !== null && now >= state.lockedUntil ? NO_LOCK : state;
  const failures = base.failures + 1;
  return failures >= maxAttempts
    ? { failures, lockedUntil: now + lockMs }
    : { failures, lockedUntil: null };
}

/** Locks for `lockMs` right away (e.g. when Firebase itself says "too many requests"). */
export function lockNow(state: LockState, now: number, maxAttempts: number, lockMs: number) {
  return { failures: Math.max(state.failures, maxAttempts), lockedUntil: now + lockMs };
}

/** mm:ss for the lock countdown. */
export function formatCountdown(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
