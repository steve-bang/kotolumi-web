import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import { sessionSchema, type SessionResult } from './schemas';

/** Records a finished run (one write per run, not per answer). Do not await while offline. */
export function saveSession(uid: string, result: SessionResult): Promise<unknown> {
  return addDoc(collection(getDb(), paths.sessions(uid)), {
    ...result,
    finishedAt: serverTimestamp(),
  });
}

export interface SessionRecord {
  kind: SessionResult['kind'];
  total: number;
  correct: number;
}

/** Runs finished in [from, to). Small: a learner finishes a handful per day. */
export async function listSessionsBetween(
  uid: string,
  from: Date,
  to: Date,
): Promise<SessionRecord[]> {
  try {
    const snap = await getDocs(
      query(
        collection(getDb(), paths.sessions(uid)),
        where('finishedAt', '>=', Timestamp.fromDate(from)),
        where('finishedAt', '<', Timestamp.fromDate(to)),
      ),
    );
    return snap.docs.flatMap((d) => {
      const parsed = sessionSchema.safeParse(d.data());
      return parsed.success
        ? [{ kind: parsed.data.kind, total: parsed.data.total, correct: parsed.data.correct }]
        : [];
    });
  } catch (e) {
    throw mapFirebaseError(e);
  }
}
