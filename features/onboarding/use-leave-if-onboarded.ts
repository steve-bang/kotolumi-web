'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ROUTES } from '@/lib/routes';
import { useSessionStore } from '@/stores/session.store';

/**
 * Onboarding is a one-time flow. A learner who has finished it (and then presses Back, or opens
 * an onboarding address) is sent Home instead of seeing it again: finishing a second time would
 * overwrite the goal and display choices they have since set in Settings.
 *
 * `skip` is for the screen that finishes onboarding itself, which must not be sent away by its own
 * save. Returns true while the learner is being sent away, so the screen can render nothing.
 */
export function useLeaveIfOnboarded(skip = false): boolean {
  const router = useRouter();
  const session = useSessionStore();
  const leaving = !skip && session.status === 'ready' && session.profile.onboardedAt !== undefined;

  useEffect(() => {
    if (leaving) router.replace(ROUTES.home);
  }, [leaving, router]);

  return leaving;
}
