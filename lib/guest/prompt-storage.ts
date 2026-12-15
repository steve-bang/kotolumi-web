/**
 * What this browser has already shown a guest. A guest lives in one browser, so localStorage is
 * enough. The in-memory copy keeps a blocked storage (private mode) from repeating the dialog on
 * every screen.
 */
const PREFIX = 'kotolumi.guest.';
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string): void {
  memory.set(key, value);
  try {
    localStorage.setItem(PREFIX + key, value);
  } catch {
    // Storage blocked or full: the in-memory copy still holds for this visit.
  }
}

export const readShownMilestone = (uid: string): number => Number(read(`prompt.${uid}`)) || 0;

export const saveShownMilestone = (uid: string, milestone: number): void =>
  write(`prompt.${uid}`, String(milestone));

export const inAppPromptSeen = (): boolean => read('in-app') !== null;

export const markInAppPromptSeen = (): void => write('in-app', '1');
