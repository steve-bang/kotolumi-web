import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';

let env: RulesTestEnvironment;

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
    await assertSucceeds(setDoc(doc(db, 'users/alice/items/hira.ka'), { box: 1 }));
  });
  it('should block other users', async () => {
    const bob = env.authenticatedContext('bob').firestore();
    await assertFails(getDoc(doc(bob, 'users/alice')));
    await assertFails(setDoc(doc(bob, 'users/alice/items/hira.ka'), { box: 1 }));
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
      setDoc(doc(alice(), 'users/alice/days/2026-12-10'), { lessons: 1, minutes: 6.5 }),
    );
    await assertFails(setDoc(doc(alice(), 'users/alice/days/today'), { lessons: 1 }));
    await assertFails(setDoc(doc(alice(), 'users/alice/days/2026-12-10'), { lessons: 'one' }));
  });
  it('should deny unknown subcollections', async () => {
    await assertFails(setDoc(doc(alice(), 'users/alice/secrets/x'), { a: 1 }));
  });
});
