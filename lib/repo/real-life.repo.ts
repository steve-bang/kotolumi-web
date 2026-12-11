import { collection, doc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { realLifeSchema } from './schemas';

/** Codes of the situations the learner has finished. Served from the local cache when offline. */
export async function listFinishedSituations(uid: string): Promise<Set<string>> {
  try {
    const snap = await getDocs(collection(getDb(), paths.realLife(uid)));
    const done = new Set<string>();
    for (const d of snap.docs) {
      // Skip malformed docs instead of failing the whole hub.
      if (realLifeSchema.safeParse(d.data({ serverTimestamps: 'estimate' })).success)
        done.add(d.id);
    }
    return done;
  } catch (e) {
    throw mapFirebaseError(e);
  }
}

/** Marks a situation finished (replaying it just refreshes `lastSeenAt`). Do not await while offline. */
export function finishSituation(uid: string, situationCode: string): Promise<void> {
  return setDoc(doc(getDb(), paths.realLifeDoc(uid, situationCode)), {
    status: 'done',
    lastSeenAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
