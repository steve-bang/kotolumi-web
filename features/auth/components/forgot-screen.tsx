'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Notice } from '@/components/ui/notice';
import { TextField } from '@/components/ui/text-field';
import { isValidEmail, maskEmail, normalizeEmail } from '@/lib/account/credentials';
import { formatCountdown } from '@/lib/account/lockout';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { sendResetEmail } from '@/lib/firebase/auth';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { useCountdown } from '@/lib/hooks/use-countdown';
import { usePasswordAuth } from '@/lib/account/use-password-auth';
import { useOnline } from '@/lib/hooks/use-online';
import { ROUTES } from '@/lib/routes';
import { AuthFrame, AuthHeading, Badge, linkClass } from './auth-frame';

const copy = vi.auth;
const MIN = 60_000;

/** Only reachable while email sign-in is on; otherwise the address leads to the sign-in screen. */
export function ForgotScreen() {
  const router = useRouter();
  const passwordAuth = usePasswordAuth();
  useEffect(() => {
    if (!passwordAuth) router.replace(ROUTES.login);
  }, [passwordAuth, router]);
  return passwordAuth ? <ForgotForm /> : null;
}

function ForgotForm() {
  const online = useOnline();
  const cooldownSeconds = useConfig(CONFIG.authResendCooldownSeconds);
  const limitMinutes = useConfig(CONFIG.authForgotLimitMinutes);
  const linkMinutes = useConfig(CONFIG.authResetLinkMinutes);

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const resend = useCountdown();
  const limit = useCountdown();

  const send = async (address: string) => {
    setBusy(true);
    setFailure(null);
    try {
      await sendResetEmail(address);
    } catch (err) {
      const e = mapFirebaseError(err);
      if (e.code === 'RATE_LIMITED') {
        limit.start(limitMinutes * MIN);
        setSentTo(null);
        return;
      }
      if (e.code === 'OFFLINE') {
        setFailure(vi.errors.OFFLINE);
        return;
      }
      // Unknown address and other refusals look exactly like success: no account enumeration.
    } finally {
      setBusy(false);
    }
    resend.start(cooldownSeconds * 1000);
    setSentTo(address);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || limit.remainingMs > 0) return;
    if (!isValidEmail(email)) {
      setError(copy.emailInvalid);
      return;
    }
    setError(undefined);
    void send(normalizeEmail(email));
  };

  if (sentTo) {
    const waiting = resend.remainingMs > 0;
    return (
      <AuthFrame centered>
        <Badge>
          <Icon name="mail" size={32} />
        </Badge>
        <h1 className="text-h1 m-0 text-center">{copy.forgotSent.title}</h1>
        <p className="text-muted-foreground text-body m-0 text-center">
          {copy.forgotSent.before} <strong className="text-foreground">{maskEmail(sentTo)}</strong>
          {copy.forgotSent.after(linkMinutes)}
        </p>
        {failure && <Notice tone="danger">{failure}</Notice>}
        <Button
          size="lg"
          variant="secondary"
          disabled={waiting || busy}
          onClick={() => void send(sentTo)}
        >
          {waiting
            ? copy.forgotSent.resendIn(formatCountdown(resend.remainingMs).replace(/^0/, ''))
            : copy.forgotSent.resend}
        </Button>
        <p className="m-0 text-center">
          <button
            type="button"
            onClick={() => setSentTo(null)}
            className={`${linkClass} bg-transparent`}
          >
            {copy.forgotSent.other}
          </button>
        </p>
        <ButtonLink href={ROUTES.login} variant="secondary" size="lg">
          {copy.backToLogin}
        </ButtonLink>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame backHref={ROUTES.login}>
      <AuthHeading title={copy.forgot.title} body={copy.forgot.body} />
      {limit.remainingMs > 0 && (
        <Notice tone="warn">
          {copy.forgot.limitBefore}{' '}
          <strong className="tabular-nums">{formatCountdown(limit.remainingMs)}</strong>.
        </Notice>
      )}
      {!online && <Notice tone="warn">{copy.login.offline}</Notice>}
      {failure && <Notice tone="danger">{failure}</Notice>}
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <TextField
          label={copy.email}
          type="email"
          autoComplete="email"
          placeholder={copy.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
        />
        <Button type="submit" size="lg" disabled={busy || limit.remainingMs > 0 || !online}>
          {busy ? copy.forgot.submitting : copy.forgot.submit}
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
