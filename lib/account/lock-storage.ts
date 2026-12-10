import { NO_LOCK, type LockState } from './lockout';

const KEY = 'kotolumi.login-lock';

export function readLock(): LockState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return NO_LOCK;
    const v = JSON.parse(raw) as Partial<LockState>;
    const failures = typeof v.failures === 'number' && v.failures >= 0 ? v.failures : 0;
    const lockedUntil = typeof v.lockedUntil === 'number' ? v.lockedUntil : null;
    return { failures, lockedUntil };
  } catch {
    return NO_LOCK;
  }
}

export function writeLock(state: LockState): void {
  try {
    if (state === NO_LOCK || (state.failures === 0 && state.lockedUntil === null)) {
      localStorage.removeItem(KEY);
    } else {
      localStorage.setItem(KEY, JSON.stringify(state));
    }
  } catch {
    /* storage unavailable: the throttle simply lasts for this page view */
  }
}
