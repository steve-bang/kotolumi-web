import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import { AppError } from '@/lib/errors/app-error';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { progressSchema, type Progress } from './schemas';

/** Served from the local cache when offline. Returns undefined for a lesson never started. */
export async function getProgress(uid: string, lessonCode: string): Promise<Progress | undefined> {
  try {
    const snap = await getDoc(doc(getDb(), paths.progressDoc(uid, lessonCode)));
    if (!snap.exists()) return undefined;
    const parsed = progressSchema.safeParse(snap.data());
    if (!parsed.success) throw new AppError('INVALID_DATA', false, parsed.error);
    return parsed.data;
  } catch (e) {
    throw mapFirebaseError(e);
  }
}

/** Do not await while offline: see lib/repo/write.ts. */
export function saveStep(uid: string, lessonCode: string, stepIndex: number): Promise<void> {
  return setDoc(
    doc(getDb(), paths.progressDoc(uid, lessonCode)),
    { stepIndex, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export function completeLesson(
  uid: string,
  lessonCode: string,
  result: { correct: number; total: number },
): Promise<void> {
  return setDoc(
    doc(getDb(), paths.progressDoc(uid, lessonCode)),
    { stepIndex: 0, ...result, completedAt: serverTimestamp(), updatedAt: serverTimestamp() },
    { merge: true },
  );
}
