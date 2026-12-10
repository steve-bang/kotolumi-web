import {
  collection,
  getDocs,
  limit as fbLimit,
  orderBy,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import type { ItemState } from '@/lib/srs/types';
import { itemSchema } from './schemas';

export async function getDueItems(uid: string, now: Date, limit: number): Promise<ItemState[]> {
  const q = query(
    collection(getDb(), paths.items(uid)),
    where('dueAt', '<=', Timestamp.fromDate(now)),
    orderBy('dueAt'),
    fbLimit(limit),
  );
  try {
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const v = itemSchema.parse(d.data({ serverTimestamps: 'estimate' }));
      return {
        code: d.id,
        ...v,
        dueAt: v.dueAt.toDate(),
        lastReviewAt: v.lastReviewAt?.toDate() ?? null,
      };
    });
  } catch (e) {
    throw mapFirebaseError(e);
  }
}
