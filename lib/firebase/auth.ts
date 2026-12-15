import {
  applyActionCode,
  confirmPasswordReset,
  connectAuthEmulator,
  deleteUser,
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  linkWithCredential,
  linkWithPopup,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  verifyPasswordResetCode,
  type Auth,
  type User,
} from 'firebase/auth';
import type { FirebaseError } from 'firebase/app';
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

/** Public project settings, to tell a developer which Firebase setup a failure came from. */
export function authTarget(): { projectId?: string; authDomain?: string } {
  const { projectId, authDomain } = getFirebaseAuth().app.options;
  return { projectId, authDomain };
}

/** The uid Firebase restored from this device, or null. Never signs anyone in (unlike ensureUser). */
export async function peekSignedInUid(): Promise<string | null> {
  const a = getFirebaseAuth();
  await a.authStateReady();
  return a.currentUser?.uid ?? null;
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

/** What the UI needs to know about the signed-in user, without handing out the SDK object. */
export interface AccountInfo {
  isGuest: boolean;
  email: string | null;
  emailVerified: boolean;
  displayName: string;
  hasPassword: boolean;
  hasGoogle: boolean;
  /** epoch ms of the last sign-in; 0 when unknown. */
  lastSignInMs: number;
  /** epoch ms of the first visit (guests keep it when they sign up); 0 when unknown. */
  createdMs: number;
}

export function readAccount(user: User): AccountInfo {
  const ids = user.providerData.map((p) => p.providerId);
  return {
    isGuest: user.isAnonymous,
    email: user.email,
    emailVerified: user.emailVerified,
    displayName: user.displayName ?? '',
    hasPassword: ids.includes('password'),
    hasGoogle: ids.includes('google.com'),
    lastSignInMs: Date.parse(user.metadata.lastSignInTime ?? '') || 0,
    createdMs: Date.parse(user.metadata.creationTime ?? '') || 0,
  };
}

function currentUser(): User {
  const user = getFirebaseAuth().currentUser;
  if (!user) throw mapFirebaseError({ code: 'auth/user-token-expired' });
  return user;
}

/** Wraps a Firebase call so every failure leaves as an AppError. */
async function guarded<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw mapFirebaseError(e);
  }
}

/** Notifies on sign-in, sign-out and token changes. Returns the unsubscribe function. */
export function onAuthChange(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(getFirebaseAuth(), cb);
}

/** Turns the guest into an account with the same uid, so no progress has to move. */
export function registerWithEmail(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<User> {
  return guarded(async () => {
    const user = currentUser();
    const credential = EmailAuthProvider.credential(input.email, input.password);
    const linked = await linkWithCredential(user, credential);
    if (input.displayName) await updateProfile(linked.user, { displayName: input.displayName });
    await sendEmailVerification(linked.user);
    return linked.user;
  });
}

export function signInWithEmail(email: string, password: string): Promise<User> {
  return guarded(
    async () => (await signInWithEmailAndPassword(getFirebaseAuth(), email, password)).user,
  );
}

/**
 * Set when linking failed because the email already has an account and the browser refused a second
 * popup: the next press signs straight in, from a fresh user gesture.
 */
let emailTaken = false;

/**
 * A guest links Google to the same uid; if that account exists already, sign in to it instead.
 * The popup must open straight from the tap (iOS Safari blocks it otherwise), so work that has to
 * finish while still signed in as the guest goes in `beforeSwitch`, never ahead of this call.
 */
export function continueWithGoogle(
  beforeSwitch: () => Promise<unknown>,
): Promise<{ user: User; signedInToExisting: boolean }> {
  return guarded(async () => {
    const provider = new GoogleAuthProvider();
    const a = getFirebaseAuth();
    const user = a.currentUser;
    if (user?.isAnonymous && !emailTaken) {
      try {
        return { user: (await linkWithPopup(user, provider)).user, signedInToExisting: false };
      } catch (e) {
        const code = (e as { code?: string }).code;
        const sameEmail = code === 'auth/email-already-in-use';
        if (code !== 'auth/credential-already-in-use' && !sameEmail) throw e;
        // The failed link usually carries the Google credential. Reuse it: a second popup opened
        // after an await is not a user gesture, so browsers (Safari, mobile) block it.
        const credential = GoogleAuthProvider.credentialFromError(e as FirebaseError);
        await beforeSwitch();
        if (credential) {
          const result = await signInWithCredential(a, credential);
          return { user: result.user, signedInToExisting: true };
        }
        try {
          return { user: (await signInWithPopup(a, provider)).user, signedInToExisting: true };
        } catch (second) {
          if (!sameEmail || (second as { code?: string }).code !== 'auth/popup-blocked') {
            throw second;
          }
          emailTaken = true;
          throw e;
        }
      }
    }
    const result = await signInWithPopup(a, provider);
    const signedInToExisting = emailTaken;
    emailTaken = false;
    return { user: result.user, signedInToExisting };
  });
}

/** Adds Google to a signed-in account (Account → Google). */
export function linkGoogleAccount(): Promise<User> {
  return guarded(async () => (await linkWithPopup(currentUser(), new GoogleAuthProvider())).user);
}

export function sendVerificationEmail(): Promise<void> {
  return guarded(() => sendEmailVerification(currentUser()));
}

export function sendResetEmail(email: string): Promise<void> {
  return guarded(() => sendPasswordResetEmail(getFirebaseAuth(), email));
}

/** Resolves with the email the reset link belongs to. */
export function checkResetCode(code: string): Promise<string> {
  return guarded(() => verifyPasswordResetCode(getFirebaseAuth(), code));
}

export function finishPasswordReset(code: string, password: string): Promise<void> {
  return guarded(() => confirmPasswordReset(getFirebaseAuth(), code, password));
}

export function confirmEmailCode(code: string): Promise<void> {
  return guarded(async () => {
    await applyActionCode(getFirebaseAuth(), code);
    await getFirebaseAuth().currentUser?.reload();
  });
}

export function setDisplayName(displayName: string): Promise<void> {
  return guarded(() => updateProfile(currentUser(), { displayName }));
}

/** Re-checks the password before a sensitive change (Firebase wants a recent sign-in). */
export function reauthenticateWithPassword(password: string): Promise<void> {
  return guarded(async () => {
    const user = currentUser();
    if (!user.email) throw mapFirebaseError({ code: 'auth/invalid-credential' });
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  });
}

export function reauthenticateWithGoogle(): Promise<void> {
  return guarded(async () => {
    await reauthenticateWithPopup(currentUser(), new GoogleAuthProvider());
  });
}

export function changePassword(password: string): Promise<void> {
  return guarded(() => updatePassword(currentUser(), password));
}

export function signOutUser(): Promise<void> {
  return guarded(() => signOut(getFirebaseAuth()));
}

export function deleteAuthUser(): Promise<void> {
  return guarded(() => deleteUser(currentUser()));
}
