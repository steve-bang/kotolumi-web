import { create } from 'zustand';
import type { AppError } from '@/lib/errors/app-error';
import type { AccountInfo } from '@/lib/firebase/auth';
import type { Profile } from '@/lib/repo';

type SessionState =
  | { status: 'loading' }
  | { status: 'ready'; uid: string; profile: Profile; account: AccountInfo }
  | { status: 'expired' }
  | { status: 'error'; error: AppError };

export const useSessionStore = create<SessionState>(() => ({ status: 'loading' }));

/** Replaces the profile of a ready session (e.g. after onboarding). No-op otherwise. */
export function updateSessionProfile(profile: Profile) {
  const s = useSessionStore.getState();
  if (s.status === 'ready') useSessionStore.setState({ ...s, profile }, true);
}

/** Replaces the account details of a ready session (after sign-up, verification, name change…). */
export function updateSessionAccount(account: AccountInfo) {
  const s = useSessionStore.getState();
  if (s.status === 'ready') useSessionStore.setState({ ...s, account }, true);
}
