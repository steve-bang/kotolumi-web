'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ROUTES } from '@/lib/routes';
import { useSessionStore } from '@/stores/session.store';

/** True once the learner has finished onboarding; otherwise sends them to it. */
export function useOnboardingGuard(): boolean {
  const router = useRouter();
  const session = useSessionStore();
  const onboarded = session.status === 'ready' && session.profile.onboardedAt !== undefined;

  useEffect(() => {
    if (session.status === 'ready' && !onboarded) router.replace(ROUTES.onboarding.welcome);
  }, [session.status, onboarded, router]);

  return onboarded;
}
