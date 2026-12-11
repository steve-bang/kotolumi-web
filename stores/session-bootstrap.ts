import type { User } from 'firebase/auth';
import { ensureUser, onAuthChange, readAccount } from '@/lib/firebase/auth';
import { loadRemoteConfig } from '@/lib/firebase/remote-config';
import { flushQueuedItems, getOrCreateProfile } from '@/lib/repo';
import { getConfig } from '@/lib/config/config-store';
import { CONFIG } from '@/lib/config/keys';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { consumeExpectedSignOut } from './sign-out-flag';
import { useSessionStore } from './session.store';
import { useUiStore } from './ui.store';

let started: Promise<void> | undefined;

/** Idempotent. Guest sign-in + profile; Remote Config loads in the background (defaults apply meanwhile). */
export function bootstrapSession(): Promise<void> {
  started ??= run().finally(() => {
    // Allow a retry after a failure; keep the result after success.
    if (useSessionStore.getState().status === 'error') started = undefined;
  });
  return started;
}

async function run() {
  void loadRemoteConfig();
  watchAuth();
  try {
    await adoptUser(await ensureUser());
  } catch (e) {
    console.error('[session] bootstrap failed', e);
    useSessionStore.setState({ status: 'error', error: mapFirebaseError(e) }, true);
  }
}

/**
 * Makes `user` the learner of this session: loads (or creates) their profile and publishes it.
 * Called at start-up and again after sign-in or sign-out switches the uid.
 */
export async function adoptUser(user: User): Promise<void> {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const profile = await getOrCreateProfile(user.uid, timeZone);
  useUiStore.getState().hydrate(profile.display);
  useSessionStore.setState(
    { status: 'ready', uid: user.uid, profile, account: readAccount(user) },
    true,
  );
  // Characters learned just before the page was closed: put them in the review queue now.
  flushQueuedItems(user.uid, getConfig(CONFIG.reviewFirstIntervalHours)).catch((e: unknown) =>
    console.error('[session] could not replay queued items', e),
  );
}

/** Forgets the current user and starts a fresh guest (after sign-out or account deletion). */
export async function startFreshGuest(): Promise<void> {
  started = undefined;
  useSessionStore.setState({ status: 'loading' }, true);
  await bootstrapSession();
}

let watching = false;

/**
 * Keeps the session in step with Firebase: publishes account changes and notices when a signed-in
 * account is signed out behind the app's back (revoked token, password changed elsewhere).
 */
export function watchAuth(): void {
  if (watching) return;
  watching = true;
  onAuthChange((user) => {
    const s = useSessionStore.getState();
    if (s.status !== 'ready') return;
    if (user) {
      if (user.uid === s.uid) useSessionStore.setState({ ...s, account: readAccount(user) }, true);
      return;
    }
    if (consumeExpectedSignOut()) return;
    if (!s.account.isGuest) useSessionStore.setState({ status: 'expired' }, true);
  });
}
