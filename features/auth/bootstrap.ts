import { ensureUser } from '@/lib/firebase/auth';
import { loadRemoteConfig } from '@/lib/firebase/remote-config';
import { getOrCreateProfile } from '@/lib/repo';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { useSessionStore } from '@/stores/session.store';
import { useUiStore } from '@/stores/ui.store';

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
  try {
    const user = await ensureUser();
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const profile = await getOrCreateProfile(user.uid, timeZone);
    useUiStore.getState().hydrate(profile.display);
    useSessionStore.setState({ status: 'ready', uid: user.uid, profile }, true);
  } catch (e) {
    console.error('[session] bootstrap failed', e);
    useSessionStore.setState({ status: 'error', error: mapFirebaseError(e) }, true);
  }
}
