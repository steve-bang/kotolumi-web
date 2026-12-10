/**
 * Tiny observable that tracks background writes, so the UI can say "syncing", "synced" or
 * "something failed" without ever blocking the learner. Fed by `syncInBackground`.
 */
export interface SyncSnapshot {
  /** Writes sent but not yet acknowledged by the server (all of them while offline). */
  pending: number;
  /** epoch ms of the last moment the queue became empty; 0 before the first write settled. */
  lastSyncedAt: number;
  /** A write was rejected by the server (rules, quota…). Cleared by `clearSyncError`. */
  failed: boolean;
}

let snapshot: SyncSnapshot = { pending: 0, lastSyncedAt: 0, failed: false };
const listeners = new Set<() => void>();

function set(next: SyncSnapshot) {
  snapshot = next;
  listeners.forEach((l) => l());
}

export const getSyncSnapshot = () => snapshot;

export function subscribeSync(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function writeStarted() {
  set({ ...snapshot, pending: snapshot.pending + 1 });
}

export function writeSettled(ok: boolean, now = Date.now()) {
  const pending = Math.max(0, snapshot.pending - 1);
  set({
    pending,
    lastSyncedAt: pending === 0 && ok ? now : snapshot.lastSyncedAt,
    failed: snapshot.failed || !ok,
  });
}

export function clearSyncError() {
  set({ ...snapshot, failed: false });
}

/** Test helper. */
export function resetSyncState() {
  set({ pending: 0, lastSyncedAt: 0, failed: false });
}
