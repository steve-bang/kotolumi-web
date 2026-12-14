'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ErrorDetails } from '@/components/feedback/error-details';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Notice } from '@/components/ui/notice';
import { TextField } from '@/components/ui/text-field';
import { isAcceptablePassword, isValidEmail, normalizeEmail } from '@/lib/account/credentials';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { sendResetEmail } from '@/lib/firebase/auth';
import { collectErrorReport } from '@/lib/errors/collect-error-report';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { usePasswordAuth } from '@/lib/account/use-password-auth';
import { useOnline } from '@/lib/hooks/use-online';
import { ROUTES } from '@/lib/routes';
import { register, signInGoogle } from '@/stores/session-actions';
import { useSessionStore } from '@/stores/session.store';
import { AuthFrame, AuthHeading, linkClass } from './auth-frame';
import { GoogleButton, OrDivider } from './google-button';
import { PasswordMeter } from './password-meter';

const copy = vi.auth;

/** Only reachable while email sign-in is on; otherwise the address leads to the sign-in screen. */
export function RegisterScreen() {
  const router = useRouter();
  const passwordAuth = usePasswordAuth();
  useEffect(() => {
    if (!passwordAuth) router.replace(ROUTES.login);
  }, [passwordAuth, router]);
  return passwordAuth ? <RegisterForm /> : null;
}

function RegisterForm() {
  const router = useRouter();
  const session = useSessionStore();
  const online = useOnline();
  const minLength = useConfig(CONFIG.authPasswordMinLength);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; agree?: string }>({});
  const [exists, setExists] = useState(false);
  const [failure, setFailure] = useState<{ message: string; report: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const signedIn = session.status === 'ready' && !session.account.isGuest;
  useEffect(() => {
    if (signedIn) router.replace(ROUTES.account);
  }, [signedIn, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next = {
      email: isValidEmail(email) ? undefined : copy.emailInvalid,
      password: isAcceptablePassword(password, minLength) ? undefined : copy.register.passwordWeak,
      agree: agreed ? undefined : copy.register.agreeRequired,
    };
    setErrors(next);
    if (next.email || next.password || next.agree) return;

    setBusy(true);
    setExists(false);
    setFailure(null);
    const address = normalizeEmail(email);
    try {
      await register({ email: address, password, displayName: name.trim() });
      router.replace(ROUTES.verify);
    } catch (err) {
      const e2 = mapFirebaseError(err);
      if (e2.code === 'AUTH_EMAIL_EXISTS') {
        // Say the same thing whether or not the address is taken, and point the owner to a reset.
        setExists(true);
        sendResetEmail(address).catch(() => undefined);
      } else {
        setFailure({ message: vi.errors[e2.code], report: collectErrorReport(e2, 'register') });
      }
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    if (busy) return;
    setBusy(true);
    setFailure(null);
    try {
      const outcome = await signInGoogle();
      router.replace(outcome === 'needs-merge' ? ROUTES.merge : ROUTES.home);
    } catch (err) {
      const e2 = mapFirebaseError(err);
      if (e2.code !== 'AUTH_CANCELLED') {
        const report = collectErrorReport(e2, 'google-sign-in');
        setFailure({ message: copy.login.googleFail, report });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame backHref={ROUTES.login}>
      <AuthHeading title={copy.register.title} body={copy.register.body} />
      <GoogleButton onClick={() => void google()} disabled={busy || !online} />
      <OrDivider />
      {!online && <Notice tone="warn">{copy.login.offline}</Notice>}
      {failure && (
        <Notice
          tone="danger"
          details={<ErrorDetails key={failure.report} report={failure.report} />}
        >
          {failure.message}
        </Notice>
      )}

      <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
        <TextField
          label={copy.email}
          type="email"
          autoComplete="email"
          placeholder={copy.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        >
          {exists && <Notice tone="info">{copy.register.exists}</Notice>}
        </TextField>
        <TextField
          label={copy.password}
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
          label={copy.register.name}
          autoComplete="given-name"
          placeholder={copy.register.namePlaceholder}
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div>
          <Checkbox checked={agreed} onChange={setAgreed} error={Boolean(errors.agree)}>
            {copy.register.agree}{' '}
            <Link
              href={ROUTES.terms}
              target="_blank"
              rel="noopener"
              className="text-brand-foreground underline"
            >
              {copy.register.terms}
            </Link>{' '}
            {copy.register.and}{' '}
            <Link
              href={ROUTES.privacy}
              target="_blank"
              rel="noopener"
              className="text-brand-foreground underline"
            >
              {copy.register.privacy}
            </Link>
          </Checkbox>
          {errors.agree && <p className="text-error text-caption m-0">{errors.agree}</p>}
        </div>
        <Button type="submit" size="lg" disabled={busy || !online}>
          {busy ? copy.register.submitting : copy.register.submit}
        </Button>
      </form>

      <p className="text-muted-foreground text-body-sm m-0 text-center">
        {copy.register.haveAccount}{' '}
        <Link href={ROUTES.login} className={linkClass}>
          {copy.register.login}
        </Link>
      </p>
    </AuthFrame>
  );
}
