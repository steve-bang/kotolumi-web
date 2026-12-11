import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { createItem } from '@/lib/srs/leitner';
import type { ItemState } from '@/lib/srs/types';
import { itemSchema } from './schemas';
import { dequeueItems, queueItems, readQueuedItems } from './items-outbox';
import { syncInBackground } from './write';

function toState(code: string, data: unknown): ItemState | null {
  const parsed = itemSchema.safeParse(data);
  if (!parsed.success) return null; // skip malformed docs instead of failing the whole screen
  const v = parsed.data;
  return {
    code,
    algo: v.algo,
    box: v.box,
    dueAt: v.dueAt.toDate(),
    lastReviewAt: v.lastReviewAt?.toDate() ?? null,
    reps: v.reps,
    lapses: v.lapses,
  };
}

/**
 * All of a learner's items. The collection is small (one doc per character/word), so one read
 * serves the queue, the counters and the session without composite indexes.
 */
export async function listItems(uid: string): Promise<ItemState[]> {
  try {
    const snap = await getDocs(collection(getDb(), paths.items(uid)));
    return snap.docs
      .map((d) => toState(d.id, d.data({ serverTimestamps: 'estimate' })))
      .filter((s): s is ItemState => s !== null);
  } catch (e) {
    throw mapFirebaseError(e);
  }
}

function toData(s: ItemState) {
  return {
    algo: s.algo,
    box: s.box,
    dueAt: Timestamp.fromDate(s.dueAt),
    lastReviewAt: s.lastReviewAt ? Timestamp.fromDate(s.lastReviewAt) : null,
    reps: s.reps,
    lapses: s.lapses,
    updatedAt: serverTimestamp(),
  };
}

/** Saves one item's new schedule. Do not await while offline. */
export function saveItem(uid: string, state: ItemState): Promise<void> {
  return setDoc(doc(getDb(), paths.itemDoc(uid, state.code)), toData(state));
}

/**
 * Creates items for newly learned codes, leaving existing ones untouched (replaying a lesson must
 * not reset a schedule). Reads first, then writes one batch. `onQueued` runs as soon as the batch
 * has been handed to Firestore (which keeps it in its offline queue), not when the server answers.
 * The returned promise settles with the server's answer: do not await it while offline.
 */
export async function ensureItems(
  uid: string,
  codes: readonly string[],
  now: Date,
  firstIntervalHours: number,
  onQueued?: () => void,
): Promise<void> {
  const existing = new Set((await listItems(uid)).map((i) => i.code));
  const fresh = codes.filter((c) => !existing.has(c));
  if (fresh.length === 0) {
    onQueued?.();
    return;
  }
  const batch = writeBatch(getDb());
  for (const code of fresh) {
    batch.set(
      doc(getDb(), paths.itemDoc(uid, code)),
      toData(createItem(code, now, firstIntervalHours)),
    );
  }
  const committed = batch.commit();
  onQueued?.();
  return committed;
}

/**
 * Puts learned characters in the review queue: stores the intent first (survives a reload), then
 * writes in the background. Call it from the tap that finishes a lesson or situation.
 */
export function queueLearnedItems(
  uid: string,
  codes: readonly string[],
  now: Date,
  firstIntervalHours: number,
): void {
  queueItems(uid, codes, now.getTime());
  flushQueuedItems(uid, firstIntervalHours).catch((e: unknown) => {
    // Left stored: the next start replays it.
    console.error('[items] could not queue learned items yet', e);
  });
}

let flushing: Promise<void> | undefined;

/**
 * Replays stored intents (also called at start-up for ones left by a closed page). Resolves once
 * every entry has been handed to Firestore, whose offline queue then owns it; a failed read leaves
 * the entry stored for the next start. Runs one at a time and picks up entries queued meanwhile.
 */
export function flushQueuedItems(uid: string, firstIntervalHours: number): Promise<void> {
  const run = async () => {
    for (let entry = readQueuedItems(uid)[0]; entry; entry = readQueuedItems(uid)[0]) {
      const done = entry;
      await new Promise<void>((resolve, reject) => {
        let handedOver = false;
        const committed = ensureItems(
          uid,
          done.codes,
          new Date(done.atMs),
          firstIntervalHours,
          () => {
            handedOver = true;
            dequeueItems(uid, done);
            resolve();
          },
        );
        committed.catch((e: unknown) => {
          if (!handedOver) reject(e);
        });
        syncInBackground(committed); // reports the server's answer (e.g. a rules rejection)
      });
    }
  };
  flushing = (flushing ?? Promise.resolve()).then(run, run);
  return flushing;
}
