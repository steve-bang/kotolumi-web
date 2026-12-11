'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { Button, ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { TextField } from '@/components/ui/text-field';
import { isAcceptablePassword } from '@/lib/account/credentials';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { checkResetCode, confirmEmailCode, finishPasswordReset } from '@/lib/firebase/auth';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { useAsync } from '@/lib/hooks/use-async';
import { ROUTES } from '@/lib/routes';
import { refreshAccount } from '@/stores/session-actions';
import { AuthFrame, AuthHeading, Badge, linkClass } from './auth-frame';
import { PasswordMeter } from './password-meter';

const copy = vi.auth;

type Checked = { mode: 'verifyEmail' } | { mode: 'resetPassword'; email: string };

/** A link's code works once: remember the answer so a re-render (or Strict Mode) cannot spend it twice. */
const checks = new Map<string, Promise<Checked>>();

function checkOnce(mode: string, code: string): Promise<Checked> {
  const key = `${mode}:${code}`;
  let p = checks.get(key);
  if (!p) {
    p =
      mode === 'verifyEmail'
        ? confirmEmailCode(code)
            .then(() => refreshAccount())
            .then(() => ({ mode: 'verifyEmail' }) as const)
        : checkResetCode(code).then((email) => ({ mode: 'resetPassword', email }) as const);
    checks.set(key, p);
    // Only a settled success is worth remembering; a failed attempt may be retried.
    p.catch(() => checks.delete(key));
  }
  return p;
}

function Expired({ verify }: { verify: boolean }) {
  const minutes = useConfig(CONFIG.authResetLinkMinutes);
  return (
    <AuthFrame centered>
      <Badge tone="warn">
        <Icon name="clock" size={32} />
      </Badge>
      <h1 className="m-0 text-center text-2xl font-semibold">{copy.linkExpired.title}</h1>
      <p className="text-ink-muted m-0 text-center text-[15px] leading-relaxed">
        {verify ? copy.linkExpired.verifyBody : copy.linkExpired.body(minutes)}
      </p>
      <ButtonLink href={verify ? ROUTES.home : ROUTES.forgot} size="lg">
        {verify ? copy.linkExpired.verifyCta : copy.linkExpired.cta}
      </ButtonLink>
      <ButtonLink href={ROUTES.login} variant="secondary" size="lg">
        {copy.backToLogin}
      </ButtonLink>
    </AuthFrame>
  );
}

function Invalid() {
  return (
    <AuthFrame centered>
      <Badge tone="warn">
        <Icon name="clock" size={32} />
      </Badge>
      <h1 className="m-0 text-center text-2xl font-semibold">{copy.linkInvalid.title}</h1>
      <p className="text-ink-muted m-0 text-center text-[15px] leading-relaxed">
        {copy.linkInvalid.body}
      </p>
      <ButtonLink href={ROUTES.forgot} size="lg">
        {copy.linkExpired.cta}
      </ButtonLink>
      <ButtonLink href={ROUTES.login} variant="secondary" size="lg">
        {copy.backToLogin}
      </ButtonLink>
    </AuthFrame>
  );
}

function Verified() {
  return (
    <AuthFrame centered>
      <Badge>
        <Icon name="check" size={32} strokeWidth={2.4} />
      </Badge>
      <h1 className="m-0 text-center text-2xl font-semibold">{copy.verified.title}</h1>
      <p className="text-ink-muted m-0 text-center text-[15px] leading-relaxed">
        {copy.verified.body}
      </p>
      <ButtonLink href={ROUTES.home} size="lg">
        {copy.verified.cta}
      </ButtonLink>
    </AuthFrame>
  );
}

function ResetForm({ code }: { code: string }) {
  const minLength = useConfig(CONFIG.authPasswordMinLength);
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [errors, setErrors] = useState<{ password?: string; again?: string }>({});
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<'done' | 'expired' | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  if (outcome === 'expired') return <Expired verify={false} />;
  if (outcome === 'done')
    return (
      <AuthFrame centered>
        <Badge>
          <Icon name="check" size={32} strokeWidth={2.4} />
        </Badge>
        <h1 className="m-0 text-center text-2xl font-semibold">{copy.resetDone.title}</h1>
        <p className="text-ink-muted m-0 text-center text-[15px] leading-relaxed">
          {copy.resetDone.body}
        </p>
        <ButtonLink href={ROUTES.login} size="lg">
          {copy.resetDone.cta}
        </ButtonLink>
      </AuthFrame>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next = {
      password: isAcceptablePassword(password, minLength) ? undefined : copy.register.passwordWeak,
      again: again === password ? undefined : copy.reset.mismatch,
    };
    setErrors(next);
    if (next.password || next.again) return;
    setBusy(true);
    setFailure(null);
    try {
      await finishPasswordReset(code, password);
      setOutcome('done');
    } catch (err) {
      const e2 = mapFirebaseError(err);
      if (e2.code === 'AUTH_LINK_EXPIRED') setOutcome('expired');
      else if (e2.code === 'AUTH_WEAK_PASSWORD') setErrors({ password: vi.errors[e2.code] });
      else setFailure(vi.errors[e2.code]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame logo>
      <AuthHeading title={copy.reset.title} body={copy.reset.body} />
      {failure && (
        <p role="alert" className="text-danger-ink m-0 text-sm">
          {failure}
        </p>
      )}
      <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-3.5">
        <TextField
          label={copy.reset.newPassword}
          type="password"
          autoComplete="new-password"
          placeholder={copy.register.passwordPlaceholder(minLength)}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          toggleLabels={{ show: copy.showPassword, hide: copy.hidePassword }}
        />
        <PasswordMeter password={password} minLength={minLength} />
        <TextField
          label={copy.reset.confirm}
          type="password"
          autoComplete="new-password"
          placeholder={copy.reset.confirmPlaceholder}
          value={again}
          onChange={(e) => setAgain(e.target.value)}
          error={errors.again}
          toggleLabels={{ show: copy.showPassword, hide: copy.hidePassword }}
        />
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? copy.reset.submitting : copy.reset.submit}
        </Button>
      </form>
      <p className="m-0 text-center">
        <Link href={ROUTES.login} className={linkClass}>
          {copy.backToLogin}
        </Link>
      </p>
    </AuthFrame>
  );
}

/** Landing page of the links in Firebase's emails: /auth/action/?mode=…&oobCode=… */
export function ActionScreen() {
  const params = useSearchParams();
  const mode = params.get('mode') ?? '';
  const code = params.get('oobCode') ?? '';
  const supported = (mode === 'verifyEmail' || mode === 'resetPassword') && code !== '';

  const load = useCallback(
    () =>
      supported ? checkOnce(mode, code) : Promise.reject({ code: 'auth/invalid-action-code' }),
    [supported, mode, code],
  );
  const { state, retry } = useAsync(load);

  if (!supported) return <Invalid />;

  if (state.status === 'loading')
    return (
      <AuthFrame centered>
        <div aria-busy="true" aria-label={copy.checking} className="flex flex-col gap-3">
          <Skeleton className="mx-auto size-[72px] rounded-full" />
          <Skeleton className="h-8 w-2/3 self-center" />
          <Skeleton className="h-16 w-full" />
        </div>
      </AuthFrame>
    );
  if (state.status === 'error') {
    if (state.error.code === 'AUTH_LINK_EXPIRED')
      return <Expired verify={mode === 'verifyEmail'} />;
    return <LoadError title={copy.checking} error={state.error} onRetry={retry} />;
  }
  return state.data.mode === 'verifyEmail' ? <Verified /> : <ResetForm code={code} />;
}
