import {
  connectAuthEmulator,
  getAuth,
  signInAnonymously,
  type Auth,
  type User,
} from 'firebase/auth';
import { getFirebaseApp, useEmulator } from './app';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';

let auth: Auth | undefined;

export function getFirebaseAuth(): Auth {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
    if (useEmulator) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  }
  return auth;
}

/** Guest first: every learner has a uid from the very first visit. */
export async function ensureUser(): Promise<User> {
  const a = getFirebaseAuth();
  await a.authStateReady();
  if (a.currentUser) return a.currentUser;
  try {
    return (await signInAnonymously(a)).user;
  } catch (e) {
    throw mapFirebaseError(e);
  }
}
