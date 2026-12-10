/**
 * A write that has not reached the server yet is not guaranteed to be visible to the first read
 * after a quick reload. Finishing onboarding is remembered here synchronously so that the learner
 * is never sent through it twice. Best effort: storage can be unavailable (private mode, quota).
 */
const key = (uid: string) => `kotolumi.onboarded.${uid}`;

export function markOnboarded(uid: string, atMs: number): void {
  try {
    localStorage.setItem(key(uid), String(atMs));
  } catch {
    // Not critical: the profile write still carries the truth.
  }
}

/** Epoch ms when onboarding finished on this device, or null. */
export function readOnboarded(uid: string): number | null {
  try {
    const raw = localStorage.getItem(key(uid));
    const ms = raw === null ? NaN : Number(raw);
    return Number.isFinite(ms) ? ms : null;
  } catch {
    return null;
  }
}
