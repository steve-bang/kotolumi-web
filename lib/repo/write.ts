import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { writeSettled, writeStarted } from './sync-state';

/**
 * Firestore resolves a write promise only after the SERVER acknowledges it, so while the learner
 * is offline it stays pending. The local cache is already updated though, so the UI must never
 * await it. Call this to let the write sync in the background and report a final failure
 * (e.g. rules rejection) once the server answers.
 */
export function syncInBackground(
  write: Promise<unknown>,
  onError?: (e: ReturnType<typeof mapFirebaseError>) => void,
) {
  writeStarted();
  write.then(
    () => writeSettled(true),
    (e: unknown) => {
      writeSettled(false);
      const err = mapFirebaseError(e);
      console.error('[sync] write rejected', err.code);
      onError?.(err);
    },
  );
}
