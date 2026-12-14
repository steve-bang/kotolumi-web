'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ErrorDetails } from '@/components/feedback/error-details';
import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/notice';
import { TextField } from '@/components/ui/text-field';
import { isValidEmail, normalizeEmail } from '@/lib/account/credentials';
import { usePasswordAuth } from '@/lib/account/use-password-auth';
import { readLock, writeLock } from '@/lib/account/lock-storage';
import {
  attemptsLeft,
  formatCountdown,
  lockNow,
  recordFailure,
  type LockState,
} from '@/lib/account/lockout';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { collectErrorReport } from '@/lib/errors/collect-error-report';
import type { AppError } from '@/lib/errors/app-error';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { useCountdown } from '@/lib/hooks/use-countdown';
import { useOnline } from '@/lib/hooks/use-online';
import { ROUTES } from '@/lib/routes';
import { signIn, signInGoogle, type SignInOutcome } from '@/stores/session-actions';
import { useSessionStore } from '@/stores/session.store';
import { AuthFrame, AuthHeading, linkClass, PerkList } from './auth-frame';
import { ConsentNote } from './consent-note';
import { GoogleButton, OrDivider } from './google-button';
import { InAppNotice } from './in-app-notice';

const copy = vi.auth;
const MIN = 60_000;

type Problem =
  | { kind: 'wrong' | 'google-conflict' }
  | { kind: 'google-fail' | 'unknown'; report: string }
  | null;

export function LoginScreen() {
  const router = useRouter();
  const passwordAuth = usePasswordAuth();
  const session = useSessionStore();
  const online = useOnline();
  const maxAttempts = useConfig(CONFIG.authMaxLoginAttempts);
  const lockMinutes = useConfig(CONFIG.authLockoutMinutes);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [lock, setLock] = useState<LockState>(readLock);
  const [problem, setProblem] = useState<Problem>(null);
  const [busy, setBusy] = useState(false);
  const [viaGoogle, setViaGoogle] = useState(false);
  const { remainingMs: lockLeft, start } = useCountdown(() => readLock().lockedUntil ?? 0);

  // Someone already signed in has no business here.
  const signedIn = session.status === 'ready' && !session.account.isGuest;
  useEffect(() => {
    if (signedIn) router.replace(ROUTES.account);
  }, [signedIn, router]);

  // The lockout belongs to password guessing; without the form there is nothing to lock.
  const locked = passwordAuth && lockLeft > 0;

  const applyLock = (next: LockState) => {
    setLock(next);
    writeLock(next);
    if (next.lockedUntil) start(next.lockedUntil - Date.now());
  };

  const done = (outcome: SignInOutcome) => {
    writeLock({ failures: 0, lockedUntil: null });
    router.replace(outcome === 'needs-merge' ? ROUTES.merge : ROUTES.home);
  };

  const fail = (e: AppError, via: 'password' | 'google') => {
    if (e.code === 'OFFLINE' || e.code === 'AUTH_CANCELLED') {
      setProblem(null);
    } else if (e.code === 'RATE_LIMITED' && passwordAuth) {
      applyLock(lockNow(lock, Date.now(), maxAttempts, lockMinutes * MIN));
      setProblem(null);
    } else if (via === 'google') {
      // With no password form, an email that is already registered just needs a second press.
      const taken = e.code === 'AUTH_EMAIL_EXISTS' && !passwordAuth;
      setProblem(
        e.code === 'AUTH_PROVIDER_CONFLICT' || taken
          ? { kind: 'google-conflict' }
          : { kind: 'google-fail', report: collectErrorReport(e, 'google-sign-in') },
      );
    } else if (e.code === 'AUTH_INVALID') {
      applyLock(recordFailure(lock, Date.now(), maxAttempts, lockMinutes * MIN));
      setProblem({ kind: 'wrong' });
    } else {
      setProblem({ kind: 'unknown', report: collectErrorReport(e, 'password-sign-in') });
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || locked) return;
    const errors = {
      email: isValidEmail(email) ? undefined : copy.emailInvalid,
      password: password ? undefined : copy.passwordRequired,
    };
    setFieldErrors(errors);
    if (errors.email || errors.password) return;
    setBusy(true);
    setProblem(null);
    try {
      done(await signIn(normalizeEmail(email), password));
    } catch (err) {
      fail(mapFirebaseError(err), 'password');
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    if (busy) return;
    setBusy(true);
    setViaGoogle(true);
    setProblem(null);
    try {
      done(await signInGoogle());
    } catch (err) {
      fail(mapFirebaseError(err), 'google');
    } finally {
      setBusy(false);
      setViaGoogle(false);
    }
  };

  const left = attemptsLeft(lock, maxAttempts);

  const googleButton = (
    <GoogleButton onClick={() => void google()} disabled={busy || !online} busy={viaGoogle} />
  );

  const notices = (
    <>
      {!online && <Notice tone="warn">{copy.login.offline}</Notice>}
      {locked && (
        <Notice tone="danger">
          {copy.login.lockedBefore(lockMinutes)}{' '}
          <strong className="tabular-nums">{formatCountdown(lockLeft)}</strong>{' '}
          {copy.login.lockedAfter}
        </Notice>
      )}
      {!locked && problem?.kind === 'wrong' && (
        <Notice tone="danger">{copy.login.wrong(left)}</Notice>
      )}
      {(problem?.kind === 'google-fail' || problem?.kind === 'unknown') && (
        <Notice
          tone="danger"
          details={<ErrorDetails key={problem.report} report={problem.report} />}
        >
          {problem.kind === 'unknown'
            ? copy.login.unknown
            : passwordAuth
              ? copy.login.googleFail
              : copy.googleOnly.fail}
        </Notice>
      )}
      {problem?.kind === 'google-conflict' && (
        <Notice tone={passwordAuth ? 'danger' : 'info'}>
          {passwordAuth ? copy.login.googleConflict : copy.googleOnly.again}
        </Notice>
      )}
    </>
  );

  const guestLink = (
    <p className="m-0 text-center">
      <Link href={ROUTES.home} className={`${linkClass} text-muted-foreground text-body-sm`}>
        {copy.guest}
      </Link>
    </p>
  );

  if (!passwordAuth) {
    return (
      <AuthFrame logo centered>
        <AuthHeading title={copy.googleOnly.title} body={copy.googleOnly.body} />
        <PerkList className="lg:hidden" />
        <InAppNotice />
        {notices}
        {googleButton}
        <ConsentNote />
        {guestLink}
      </AuthFrame>
    );
  }

  return (
    <AuthFrame logo>
      <AuthHeading title={copy.login.title} body={copy.login.body} />
      <InAppNotice />
      {googleButton}
      <OrDivider />

      {notices}

      <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
        <TextField
          label={copy.email}
          type="email"
          autoComplete="email"
          placeholder={copy.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />
        <TextField
          label={copy.password}
          type="password"
          autoComplete="current-password"
          placeholder={copy.login.passwordPlaceholder}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          toggleLabels={{ show: copy.showPassword, hide: copy.hidePassword }}
        />
        <div className="flex justify-end">
          <Link href={ROUTES.forgot} className={`${linkClass} text-body-sm`}>
            {copy.login.forgot}
          </Link>
        </div>
        <Button type="submit" size="lg" disabled={busy || locked || !online}>
          {busy ? copy.login.submitting : copy.login.submit}
        </Button>
      </form>

      <p className="text-muted-foreground text-body-sm m-0 text-center">
        {copy.login.noAccount}{' '}
        <Link href={ROUTES.register} className={linkClass}>
          {copy.login.register}
        </Link>
      </p>
      {guestLink}
    </AuthFrame>
  );
}
