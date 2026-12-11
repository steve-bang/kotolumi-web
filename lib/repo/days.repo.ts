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
export function recordLessonDay(
  uid: string,
  day: string,
  minutes: number,
  points: number,
): Promise<void> {
  return setDoc(
    doc(getDb(), paths.dayDoc(uid, day)),
    { lessons: increment(1), minutes: increment(minutes), points: increment(points) },
    { merge: true },
  );
}

/**
 * Adds one step of a review/practice run to the learner's day, so a session left half-way still counts.
 * The first step of a run (`first`) also counts the run itself, which is what makes the day "studied".
 * Do not await while offline.
 */
export function recordReviewStep(
  uid: string,
  day: string,
  step: { first: boolean; minutes: number; points: number },
): Promise<void> {
  return setDoc(
    doc(getDb(), paths.dayDoc(uid, day)),
    {
      ...(step.first ? { reviews: increment(1) } : {}),
      minutes: increment(step.minutes),
      points: increment(step.points),
    },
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

/** What a learner did on one day (yyyy-MM-dd). */
export interface DayRecord {
  day: string;
  lessons: number;
  reviews: number;
  minutes: number;
  points: number;
}

const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);

/** Every recorded day, oldest first. One small doc per active day, so one read serves the Journey. */
export async function listDays(uid: string): Promise<DayRecord[]> {
  try {
    const snap = await getDocs(query(collection(getDb(), paths.days(uid)), orderBy(documentId())));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        day: d.id,
        lessons: count(data.lessons),
        reviews: count(data.reviews),
        minutes: count(data.minutes),
        points: count(data.points),
      };
    });
  } catch (e) {
    throw mapFirebaseError(e);
  }
}
