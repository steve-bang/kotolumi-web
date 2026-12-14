'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { vi } from '@/lib/copy/vi';
import { collectErrorReport } from '@/lib/errors/collect-error-report';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { ROUTES } from '@/lib/routes';
import { signInGoogle, type SignInOutcome } from '@/stores/session-actions';
import { showToast } from '@/stores/toast.store';

export type GoogleProblem = { kind: 'again' } | { kind: 'failed'; report: string } | null;

/**
 * Continue with Google from the guest invitation. `run` must be called straight from the tap:
 * anything awaited before it would cost the gesture that lets the popup open.
 */
export function useGoogleSignIn(onDone: () => void) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<GoogleProblem>(null);

  const finish = (outcome: SignInOutcome) => {
    onDone();
    if (outcome === 'needs-merge') router.push(ROUTES.merge);
    else showToast({ tone: 'success', message: vi.guestPrompt.saved });
  };

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      finish(await signInGoogle());
    } catch (err) {
      const e = mapFirebaseError(err);
      if (e.code === 'AUTH_EMAIL_EXISTS') setProblem({ kind: 'again' });
      else if (e.code !== 'AUTH_CANCELLED' && e.code !== 'OFFLINE') {
        setProblem({ kind: 'failed', report: collectErrorReport(e, 'google-sign-in') });
      }
    } finally {
      setBusy(false);
    }
  };

  return { run, busy, problem };
}
