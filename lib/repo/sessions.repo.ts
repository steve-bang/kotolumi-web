import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import type { SessionResult } from './schemas';

/** Records a finished run (one write per run, not per answer). Do not await while offline. */
export function saveSession(uid: string, result: SessionResult): Promise<unknown> {
  return addDoc(collection(getDb(), paths.sessions(uid)), {
    ...result,
    finishedAt: serverTimestamp(),
  });
}
