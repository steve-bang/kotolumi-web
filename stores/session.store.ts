import { create } from 'zustand';
import type { AppError } from '@/lib/errors/app-error';
import type { Profile } from '@/lib/repo';

type SessionState =
  | { status: 'loading' }
  | { status: 'ready'; uid: string; profile: Profile }
  | { status: 'error'; error: AppError };

export const useSessionStore = create<SessionState>(() => ({ status: 'loading' }));

/** Replaces the profile of a ready session (e.g. after onboarding). No-op otherwise. */
export function updateSessionProfile(profile: Profile) {
  const s = useSessionStore.getState();
  if (s.status === 'ready') useSessionStore.setState({ ...s, profile }, true);
}
