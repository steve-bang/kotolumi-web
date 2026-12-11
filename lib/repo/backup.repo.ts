import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
  type CollectionReference,
  type WriteBatch,
} from 'firebase/firestore';
import { AppError } from '@/lib/errors/app-error';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import {
  backupDataSchema,
  type BackupData,
  type BackupDay,
  type BackupItem,
  type BackupProgress,
  type BackupRealLife,
  type BackupSession,
} from '@/lib/export/schema';
import {
  dayDataSchema,
  itemSchema,
  profileSchema,
  progressSchema,
  realLifeSchema,
  sessionSchema,
} from './schemas';

type Stamp = { toDate(): Date };
const iso = (t: Stamp) => t.toDate().toISOString();
const optIso = (t: Stamp | undefined) => (t ? iso(t) : undefined);

/** Firestore allows 500 operations per batch; stay well under. */
const BATCH_SIZE = 400;

function requireOnline() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) throw new AppError('OFFLINE', true);
}

/** Every document the learner owns, as plain data ready to be exported or merged. */
export async function readBackupData(uid: string): Promise<BackupData> {
  const db = getDb();
  const read = { serverTimestamps: 'estimate' } as const;
  try {
    const [profileSnap, progress, items, days, sessions, realLife] = await Promise.all([
      getDoc(doc(db, paths.user(uid))),
      getDocs(collection(db, paths.progress(uid))),
      getDocs(collection(db, paths.items(uid))),
      getDocs(collection(db, paths.days(uid))),
      getDocs(collection(db, paths.sessions(uid))),
      getDocs(collection(db, paths.realLife(uid))),
    ]);
    const profile = profileSchema.parse(profileSnap.exists() ? profileSnap.data(read) : {});

    const data = {
      profile: {
        displayName: profile.displayName,
        timeZone: profile.timeZone,
        scripts: profile.scripts,
        level: profile.level,
        dailyGoalMinutes: profile.dailyGoalMinutes,
        display: profile.display,
        habit: profile.habit,
        onboardedAt: optIso(profile.onboardedAt),
      },
      progress: collect<BackupProgress>(progress.docs, (d) => {
        const p = progressSchema.safeParse(d.data(read));
        return p.success
          ? {
              stepIndex: p.data.stepIndex,
              correct: p.data.correct,
              total: p.data.total,
              completedAt: optIso(p.data.completedAt),
            }
          : null;
      }),
      items: collect<BackupItem>(items.docs, (d) => {
        const p = itemSchema.safeParse(d.data(read));
        return p.success
          ? {
              box: p.data.box,
              dueAt: iso(p.data.dueAt),
              lastReviewAt: p.data.lastReviewAt ? iso(p.data.lastReviewAt) : null,
              reps: p.data.reps,
              lapses: p.data.lapses,
            }
          : null;
      }),
      days: collect<BackupDay>(days.docs, (d) => {
        const p = dayDataSchema.safeParse(d.data(read));
        return p.success ? p.data : null;
      }),
      realLife: collect<BackupRealLife>(realLife.docs, (d) => {
        const p = realLifeSchema.safeParse(d.data(read));
        return p.success ? { lastSeenAt: iso(p.data.lastSeenAt) } : null;
      }),
      sessions: sessions.docs.flatMap((d): BackupSession[] => {
        const raw = d.data(read) as { finishedAt?: Stamp };
        const p = sessionSchema.safeParse(raw);
        return p.success && raw.finishedAt ? [{ ...p.data, finishedAt: iso(raw.finishedAt) }] : [];
      }),
    };
    return backupDataSchema.parse(data);
  } catch (e) {
    throw mapFirebaseError(e);
  }
}

function collect<T>(
  docs: { id: string; data(o: { serverTimestamps: 'estimate' }): unknown }[],
  pick: (d: (typeof docs)[number]) => T | null,
): Record<string, T> {
  const out: Record<string, T> = {};
  for (const d of docs) {
    const value = pick(d);
    if (value !== null) out[d.id] = value;
  }
  return out;
}

/** Runs queued operations in batches that stay under Firestore's limit. */
class Batcher {
  private batch: WriteBatch = writeBatch(getDb());
  private count = 0;
  private commits: Promise<void>[] = [];

  add(op: (b: WriteBatch) => void) {
    op(this.batch);
    if (++this.count >= BATCH_SIZE) this.flush();
  }

  private flush() {
    if (this.count === 0) return;
    this.commits.push(this.batch.commit());
    this.batch = writeBatch(getDb());
    this.count = 0;
  }

  async done() {
    this.flush();
    await Promise.all(this.commits);
  }
}

async function listIds(ref: CollectionReference): Promise<string[]> {
  return (await getDocs(ref)).docs.map((d) => d.id);
}

/**
 * Writes `data` into the learner's account. With `replace`, documents that are not in `data`
 * are deleted first, so the account ends up identical to the file. Needs a connection: the
 * caller shows the result, so it waits for the server instead of relying on the local cache.
 */
export async function writeBackupData(
  uid: string,
  data: BackupData,
  mode: 'replace' | 'upsert',
): Promise<void> {
  requireOnline();
  const db = getDb();
  try {
    const b = new Batcher();
    const keep = {
      progress: new Set(Object.keys(data.progress)),
      items: new Set(Object.keys(data.items)),
      days: new Set(Object.keys(data.days)),
      realLife: new Set(Object.keys(data.realLife)),
    };

    if (mode === 'replace') {
      const stale = async (ref: CollectionReference, keepIds: Set<string>) => {
        for (const id of await listIds(ref)) {
          if (!keepIds.has(id)) b.add((w) => w.delete(doc(ref, id)));
        }
      };
      await stale(collection(db, paths.progress(uid)), keep.progress);
      await stale(collection(db, paths.items(uid)), keep.items);
      await stale(collection(db, paths.days(uid)), keep.days);
      await stale(collection(db, paths.realLife(uid)), keep.realLife);
      await stale(collection(db, paths.sessions(uid)), new Set()); // ids are random: rewrite all
    }

    for (const [code, p] of Object.entries(data.progress)) {
      b.add((w) =>
        w.set(doc(db, paths.progressDoc(uid, code)), {
          stepIndex: p.stepIndex,
          ...(p.correct !== undefined && { correct: p.correct }),
          ...(p.total !== undefined && { total: p.total }),
          ...(p.completedAt && { completedAt: Timestamp.fromDate(new Date(p.completedAt)) }),
          updatedAt: serverTimestamp(),
        }),
      );
    }
    for (const [code, i] of Object.entries(data.items)) {
      b.add((w) =>
        w.set(doc(db, paths.itemDoc(uid, code)), {
          algo: 'leitner',
          box: i.box,
          dueAt: Timestamp.fromDate(new Date(i.dueAt)),
          lastReviewAt: i.lastReviewAt ? Timestamp.fromDate(new Date(i.lastReviewAt)) : null,
          reps: i.reps,
          lapses: i.lapses,
          updatedAt: serverTimestamp(),
        }),
      );
    }
    for (const [situation, r] of Object.entries(data.realLife)) {
      b.add((w) =>
        w.set(doc(db, paths.realLifeDoc(uid, situation)), {
          status: 'done',
          lastSeenAt: Timestamp.fromDate(new Date(r.lastSeenAt)),
          updatedAt: serverTimestamp(),
        }),
      );
    }
    for (const [day, d] of Object.entries(data.days)) {
      b.add((w) => w.set(doc(db, paths.dayDoc(uid, day)), d));
    }
    const sessions = collection(db, paths.sessions(uid));
    if (mode === 'upsert') {
      // Sessions have random ids: skip the ones already stored to avoid duplicates on a merge.
      const stored = new Set(
        (await getDocs(sessions)).docs.map((d) => sessionKeyOf(d.data() as StoredSession)),
      );
      data = { ...data, sessions: data.sessions.filter((s) => !stored.has(sessionKeyOf(s))) };
    }
    for (const s of data.sessions) {
      b.add((w) =>
        w.set(doc(sessions), { ...s, finishedAt: Timestamp.fromDate(new Date(s.finishedAt)) }),
      );
    }
    await b.done();

    const p = data.profile;
    await setDoc(
      doc(db, paths.user(uid)),
      {
        displayName: p.displayName,
        scripts: p.scripts,
        level: p.level,
        dailyGoalMinutes: p.dailyGoalMinutes,
        display: p.display,
        ...(p.habit && { habit: p.habit }),
        ...(p.onboardedAt && { onboardedAt: Timestamp.fromDate(new Date(p.onboardedAt)) }),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (e) {
    throw mapFirebaseError(e);
  }
}

type StoredSession = Omit<BackupSession, 'finishedAt'> & { finishedAt?: Stamp | string };

function sessionKeyOf(s: StoredSession): string {
  const at = typeof s.finishedAt === 'string' ? s.finishedAt : s.finishedAt?.toDate().toISOString();
  return `${at}|${s.kind}|${s.total}|${s.correct}`;
}

const SUBCOLLECTIONS = ['progress', 'items', 'days', 'sessions', 'realLife'] as const;

/** Deletes everything stored for the learner, profile last. Needs a connection. */
export async function deleteAllUserData(uid: string): Promise<void> {
  requireOnline();
  const db = getDb();
  try {
    const b = new Batcher();
    for (const name of SUBCOLLECTIONS) {
      const ref = collection(db, paths[name](uid));
      for (const id of await listIds(ref)) b.add((w) => w.delete(doc(ref, id)));
    }
    await b.done();
    const last = new Batcher();
    last.add((w) => w.delete(doc(db, paths.user(uid))));
    await last.done();
  } catch (e) {
    throw mapFirebaseError(e);
  }
}
