import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { addDoc, collection, doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { readFileSync } from 'node:fs';

let env: RulesTestEnvironment;

const item = (over: Record<string, unknown> = {}) => ({
  algo: 'leitner',
  box: 1,
  dueAt: Timestamp.now(),
  lastReviewAt: null,
  reps: 0,
  lapses: 0,
  ...over,
});

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-kotolumi',
    firestore: { rules: readFileSync('firebase/firestore.rules', 'utf8') },
  });
});
afterAll(() => env.cleanup());
beforeEach(() => env.clearFirestore());

describe('users/{uid} rules', () => {
  it('should let the owner read and write own profile and subcollections', async () => {
    const db = env.authenticatedContext('alice').firestore();
    await assertSucceeds(setDoc(doc(db, 'users/alice'), { schemaVersion: 1 }));
    await assertSucceeds(getDoc(doc(db, 'users/alice')));
    await assertSucceeds(setDoc(doc(db, 'users/alice/items/hira.ka'), item()));
  });
  it('should block other users', async () => {
    const bob = env.authenticatedContext('bob').firestore();
    await assertFails(getDoc(doc(bob, 'users/alice')));
    await assertFails(setDoc(doc(bob, 'users/alice/items/hira.ka'), item()));
  });
  it('should block signed-out access', async () => {
    const anon = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anon, 'users/alice')));
  });
  it('should deny config/server to clients', async () => {
    const db = env.authenticatedContext('alice').firestore();
    await assertFails(getDoc(doc(db, 'config/server')));
  });
});

describe('progress and days validation', () => {
  const alice = () => env.authenticatedContext('alice').firestore();

  it('should accept a valid progress document', async () => {
    await assertSucceeds(
      setDoc(doc(alice(), 'users/alice/progress/lesson.hira-k'), { stepIndex: 1 }),
    );
    await assertSucceeds(
      setDoc(
        doc(alice(), 'users/alice/progress/lesson.hira-k'),
        { stepIndex: 0, correct: 2, total: 3 },
        { merge: true },
      ),
    );
  });
  it('should reject progress with a wrong type, out-of-range value or unknown field', async () => {
    const ref = doc(alice(), 'users/alice/progress/lesson.hira-k');
    await assertFails(setDoc(ref, { stepIndex: '1' }));
    await assertFails(setDoc(ref, { stepIndex: 99 }));
    await assertFails(setDoc(ref, { stepIndex: 1, isAdmin: true }));
  });
  it('should accept day counters and reject malformed day ids or fields', async () => {
    await assertSucceeds(
      setDoc(doc(alice(), 'users/alice/days/2026-12-10'), { lessons: 1, minutes: 6.5, points: 30 }),
    );
    await assertFails(setDoc(doc(alice(), 'users/alice/days/today'), { lessons: 1 }));
    await assertFails(setDoc(doc(alice(), 'users/alice/days/2026-12-10'), { lessons: 'one' }));
    await assertFails(setDoc(doc(alice(), 'users/alice/days/2026-12-10'), { points: 'lots' }));
  });
  it('should deny unknown subcollections', async () => {
    await assertFails(setDoc(doc(alice(), 'users/alice/secrets/x'), { a: 1 }));
  });
});

describe('items and sessions rules', () => {
  const alice = () => env.authenticatedContext('alice').firestore();

  it('should accept a valid item and reject malformed ones', async () => {
    const ref = doc(alice(), 'users/alice/items/hira.ka');
    await assertSucceeds(setDoc(ref, item({ lastReviewAt: Timestamp.now(), box: 3 })));
    await assertFails(setDoc(ref, item({ box: 0 })));
    await assertFails(setDoc(ref, item({ box: 'high' })));
    await assertFails(setDoc(ref, item({ algo: 'fsrs' })));
    await assertFails(setDoc(ref, item({ dueAt: 'tomorrow' })));
    await assertFails(setDoc(ref, item({ reps: -1 })));
    await assertFails(setDoc(ref, item({ extra: true })));
  });
  it('should require every scheduling field', async () => {
    const missing: Record<string, unknown> = item();
    delete missing.lapses;
    await assertFails(setDoc(doc(alice(), 'users/alice/items/hira.ki'), missing));
  });
  it('should accept a finished session and reject impossible ones', async () => {
    const col = collection(alice(), 'users/alice/sessions');
    await assertSucceeds(addDoc(col, { kind: 'review', total: 12, correct: 10, minutes: 4 }));
    await assertFails(addDoc(col, { kind: 'review', total: 3, correct: 5, minutes: 1 }));
    await assertFails(addDoc(col, { kind: 'cheat', total: 3, correct: 1, minutes: 1 }));
    await assertFails(
      addDoc(col, { kind: 'review', total: 3, correct: 1, minutes: 1, admin: true }),
    );
  });
  it('should not let a session be edited after it was written', async () => {
    const ref = doc(alice(), 'users/alice/sessions/s1');
    await assertSucceeds(setDoc(ref, { kind: 'practice', total: 5, correct: 5, minutes: 2 }));
    await assertFails(setDoc(ref, { kind: 'practice', total: 5, correct: 4, minutes: 2 }));
  });
});

describe('realLife rules', () => {
  const done = (over: Record<string, unknown> = {}) => ({
    status: 'done',
    lastSeenAt: Timestamp.now(),
    ...over,
  });

  it('should accept a finished situation and its replay', async () => {
    const db = env.authenticatedContext('alice').firestore();
    await assertSucceeds(setDoc(doc(db, 'users/alice/realLife/sign.1'), done()));
    await assertSucceeds(setDoc(doc(db, 'users/alice/realLife/sign.1'), done()));
  });
  it('should reject malformed documents', async () => {
    const db = env.authenticatedContext('alice').firestore();
    await assertFails(setDoc(doc(db, 'users/alice/realLife/sign.1'), done({ status: 'skipped' })));
    await assertFails(setDoc(doc(db, 'users/alice/realLife/sign.1'), done({ lastSeenAt: 'now' })));
    await assertFails(setDoc(doc(db, 'users/alice/realLife/sign.1'), done({ extra: 1 })));
    await assertFails(setDoc(doc(db, 'users/alice/realLife/sign.1'), { status: 'done' }));
  });
  it('should reject codes that are not situation codes', async () => {
    const db = env.authenticatedContext('alice').firestore();
    await assertFails(setDoc(doc(db, 'users/alice/realLife/anything'), done()));
    await assertFails(setDoc(doc(db, 'users/alice/realLife/sign.123'), done()));
  });
  it('should keep one learner out of another learner’s progress', async () => {
    const bob = env.authenticatedContext('bob').firestore();
    await assertFails(setDoc(doc(bob, 'users/alice/realLife/sign.1'), done()));
  });
});
