'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ROUTES } from '@/lib/routes';
import { useSessionStore } from '@/stores/session.store';

/**
 * True once the learner has finished onboarding. Otherwise a guest is sent to the landing page, and
 * someone who just signed in with a new account goes straight to the first onboarding step.
 */
export function useOnboardingGuard(): boolean {
  const router = useRouter();
  const session = useSessionStore();
  const onboarded = session.status === 'ready' && session.profile.onboardedAt !== undefined;

  const signedIn = session.status === 'ready' && !session.account.isGuest;

  useEffect(() => {
    if (session.status !== 'ready' || onboarded) return;
    router.replace(signedIn ? ROUTES.onboarding.level : ROUTES.root);
  }, [session.status, onboarded, signedIn, router]);

  return onboarded;
}
