import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';

/** Adds one finished lesson (and its minutes) to the learner's day. Do not await while offline. */
export function recordLessonDay(uid: string, day: string, minutes: number): Promise<void> {
  return setDoc(
    doc(getDb(), paths.dayDoc(uid, day)),
    { lessons: increment(1), minutes: increment(minutes) },
    { merge: true },
  );
}

/** Adds one finished review/practice run to the learner's day. Do not await while offline. */
export function recordReviewDay(uid: string, day: string, minutes: number): Promise<void> {
  return setDoc(
    doc(getDb(), paths.dayDoc(uid, day)),
    { reviews: increment(1), minutes: increment(minutes) },
    { merge: true },
  );
}

/** Active days (yyyy-MM-dd) from `sinceDay` on, oldest first. Doc IDs are the dates, so ID order is date order. */
export async function getActiveDaysSince(uid: string, sinceDay: string): Promise<string[]> {
  try {
    const snap = await getDocs(
      query(
        collection(getDb(), paths.days(uid)),
        where(documentId(), '>=', sinceDay),
        orderBy(documentId()),
      ),
    );
    return snap.docs.map((d) => d.id);
  } catch (e) {
    throw mapFirebaseError(e);
  }
}

/** Minutes studied on one day; 0 when nothing was recorded. */
export async function getMinutesOn(uid: string, day: string): Promise<number> {
  try {
    const snap = await getDoc(doc(getDb(), paths.dayDoc(uid, day)));
    const minutes: unknown = snap.data()?.minutes;
    return typeof minutes === 'number' && Number.isFinite(minutes) ? minutes : 0;
  } catch (e) {
    throw mapFirebaseError(e);
  }
}
