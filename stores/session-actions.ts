import type { User } from 'firebase/auth';
import {
  continueWithGoogle,
  deleteAuthUser,
  getFirebaseAuth,
  readAccount,
  registerWithEmail,
  signInWithEmail,
  signOutUser,
} from '@/lib/firebase/auth';
import { clearPendingMerge, readPendingMerge, savePendingMerge } from '@/lib/export/pending-merge';
import { mergeData } from '@/lib/export/merge';
import type { BackupData } from '@/lib/export/schema';
import { isEmptyData } from '@/lib/export/summary';
import { AppError } from '@/lib/errors/app-error';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import {
  deleteAllUserData,
  readBackupData,
  syncInBackground,
  updateProfile,
  writeBackupData,
} from '@/lib/repo';
import { adoptUser, startFreshGuest } from './session-bootstrap';
import { expectSignOut } from './sign-out-flag';
import { updateSessionProfile, useSessionStore } from './session.store';

/**
 * Account orchestration shared by the auth and account screens. Each function either completes
 * or throws an AppError, so screens only choose which message to show.
 */

function readySession() {
  const s = useSessionStore.getState();
  if (s.status !== 'ready') throw new AppError('AUTH_SESSION_EXPIRED');
  return s;
}

/** The current guest's data, read before a sign-in replaces the user; null for an account. */
async function snapshotGuest(): Promise<BackupData | null> {
  const s = readySession();
  return s.account.isGuest ? readBackupData(s.uid) : null;
}

export async function register(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<void> {
  const s = readySession();
  const user = await registerWithEmail(input);
  if (input.displayName) {
    const { profile, write } = updateProfile(s.uid, s.profile, { displayName: input.displayName });
    syncInBackground(write);
    updateSessionProfile(profile);
  }
  await adoptUser(user);
}

export type SignInOutcome = 'entered' | 'needs-merge';

/**
 * After the uid changed to `user`: carries the guest's progress over when the account is empty,
 * asks the learner when both sides have progress, and does nothing when the guest had none.
 */
async function enterAccount(user: User, guest: BackupData | null): Promise<SignInOutcome> {
  if (!guest || isEmptyData(guest)) {
    await adoptUser(user);
    return 'entered';
  }
  const account = await readBackupData(user.uid);
  if (isEmptyData(account)) {
    await writeBackupData(user.uid, mergeData(account, guest, 'best'), 'upsert');
    await adoptUser(user);
    return 'entered';
  }
  savePendingMerge(guest);
  await adoptUser(user);
  return 'needs-merge';
}

export async function signIn(email: string, password: string): Promise<SignInOutcome> {
  const guest = await snapshotGuest();
  return enterAccount(await signInWithEmail(email, password), guest);
}

export async function signInGoogle(): Promise<SignInOutcome> {
  // Started, not awaited: waiting here would cost the tap that lets the popup open.
  const snapshot = snapshotGuest();
  snapshot.catch(() => undefined); // only matters if we switch accounts, where it is awaited
  const { user, signedInToExisting } = await continueWithGoogle(() => snapshot);
  if (!signedInToExisting) {
    await adoptUser(user); // linked to the guest: same uid, nothing to merge
    return 'entered';
  }
  return enterAccount(user, await snapshot);
}

export type MergeChoice = 'merge' | 'account' | 'guest';

/** Applies the learner's choice from the merge screen, then reloads the session. */
export async function resolveMerge(choice: MergeChoice): Promise<void> {
  const s = readySession();
  const guest = readPendingMerge();
  if (!guest) return;
  if (choice !== 'account') {
    const account = await readBackupData(s.uid);
    const next =
      choice === 'merge'
        ? mergeData(account, guest, 'best')
        : {
            ...guest,
            profile: { ...guest.profile, displayName: account.profile.displayName },
          };
    await writeBackupData(s.uid, next, choice === 'merge' ? 'upsert' : 'replace');
  }
  clearPendingMerge();
  const user = getFirebaseAuth().currentUser;
  if (user) await adoptUser(user);
}

/** Signs out and returns to a clean guest session. */
export async function logout(): Promise<void> {
  expectSignOut();
  try {
    await signOutUser();
  } catch (e) {
    expectSignOut(false);
    throw e;
  }
  clearPendingMerge();
  await startFreshGuest();
}

/** Deletes the learner's data and then the account. Caller makes sure the sign-in is recent. */
export async function deleteAccount(): Promise<void> {
  const s = readySession();
  await deleteAllUserData(s.uid);
  expectSignOut();
  try {
    await deleteAuthUser();
  } catch (e) {
    // An old anonymous user cannot sign in again to prove itself. Its data is already gone,
    // so dropping the session is enough.
    if (s.account.isGuest && mapFirebaseError(e).code === 'AUTH_REQUIRES_RECENT_LOGIN') {
      await signOutUser();
    } else {
      expectSignOut(false);
      throw e;
    }
  }
  clearPendingMerge();
  await startFreshGuest();
}

/** Re-reads Firebase's view of the user (after a verification link, name or provider change). */
export async function refreshAccount(): Promise<void> {
  const user = getFirebaseAuth().currentUser;
  if (!user) return;
  await user.reload();
  const s = useSessionStore.getState();
  if (s.status === 'ready') useSessionStore.setState({ ...s, account: readAccount(user) }, true);
}

/** Reloads the profile and account of the current user (after a restore replaced their data). */
export async function refreshSession(): Promise<void> {
  const user = getFirebaseAuth().currentUser;
  if (user) await adoptUser(user);
}
