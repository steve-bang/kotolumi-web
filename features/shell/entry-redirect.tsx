'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ROUTES } from '@/lib/routes';
import { useSessionStore } from '@/stores/session.store';

/** "/" sends new learners to onboarding and everyone else to Home. */
export function EntryRedirect() {
  const router = useRouter();
  const session = useSessionStore();
  const target =
    session.status === 'ready'
      ? session.profile.onboardedAt
        ? ROUTES.home
        : ROUTES.onboarding.welcome
      : null;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  return null;
}
