/** Remembers on this device that a one-time screen was shown. Storage failures mean "not seen". */
const PREFIX = 'kotolumi.seen.';

export function hasSeen(key: string): boolean {
  try {
    return localStorage.getItem(PREFIX + key) !== null;
  } catch {
    return false;
  }
}

export function markSeen(key: string): void {
  try {
    localStorage.setItem(PREFIX + key, '1');
  } catch {
    // Private mode or full storage: the screen may show again, which is harmless.
  }
}

export const seenKeys = {
  comeback: (uid: string, today: string) => `comeback.${uid}.${today}`,
  recap: (uid: string, weekStart: string) => `recap.${uid}.${weekStart}`,
};
