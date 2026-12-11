/**
 * A write that has not reached the server yet is not guaranteed to be visible to the first read
 * after a quick reload. Finishing onboarding is remembered here synchronously so that the learner
 * is never sent through it twice. Best effort: storage can be unavailable (private mode, quota).
 */
const PREFIX = 'kotolumi.onboarded.';
const key = (uid: string) => `${PREFIX}${uid}`;

export function markOnboarded(uid: string, atMs: number): void {
  try {
    localStorage.setItem(key(uid), String(atMs));
  } catch {
    // Not critical: the profile write still carries the truth.
  }
}

/** True if anyone finished onboarding on this device (the learner is not known yet). */
export function hasOnboardedHere(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      if (localStorage.key(i)?.startsWith(PREFIX)) return true;
    }
  } catch {
    // Storage unavailable: show the first-visit page.
  }
  return false;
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
