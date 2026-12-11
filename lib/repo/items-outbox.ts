/**
 * Learned characters are put in the review queue by a write that first has to READ the learner's
 * items. If the page is closed or reloaded right after finishing a lesson, that write never starts
 * and the characters silently never get reviewed. So the intent is stored here synchronously, at
 * the moment of the tap, and replayed on the next start until it has been handed to Firestore
 * (which then keeps it in its own offline queue). Best effort: storage can be unavailable.
 */
export interface QueuedItems {
  atMs: number;
  codes: string[];
}

const key = (uid: string) => `kotolumi.outbox.items.${uid}`;

function parse(raw: string | null): QueuedItems[] {
  if (raw === null) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (e): e is QueuedItems =>
        typeof e === 'object' &&
        e !== null &&
        typeof (e as QueuedItems).atMs === 'number' &&
        Array.isArray((e as QueuedItems).codes) &&
        (e as QueuedItems).codes.every((c) => typeof c === 'string'),
    );
  } catch {
    return [];
  }
}

export function readQueuedItems(uid: string): QueuedItems[] {
  try {
    return parse(localStorage.getItem(key(uid)));
  } catch {
    return [];
  }
}

function save(uid: string, entries: QueuedItems[]): void {
  try {
    if (entries.length === 0) localStorage.removeItem(key(uid));
    else localStorage.setItem(key(uid), JSON.stringify(entries));
  } catch {
    // Not critical: the normal write path still runs.
  }
}

/** Remembers that `codes` were learned at `atMs`. Synchronous on purpose. */
export function queueItems(uid: string, codes: readonly string[], atMs: number): void {
  if (codes.length === 0) return;
  save(uid, [...readQueuedItems(uid), { atMs, codes: [...codes] }]);
}

/** Forgets one entry once it has been handed to Firestore. */
export function dequeueItems(uid: string, entry: QueuedItems): void {
  save(
    uid,
    readQueuedItems(uid).filter((e) => !(e.atMs === entry.atMs && sameCodes(e.codes, entry.codes))),
  );
}

const sameCodes = (a: string[], b: string[]) =>
  a.length === b.length && a.every((c, i) => c === b[i]);
