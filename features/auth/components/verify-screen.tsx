'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Notice } from '@/components/ui/notice';
import { maskEmail } from '@/lib/account/credentials';
import { formatCountdown } from '@/lib/account/lockout';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { sendVerificationEmail } from '@/lib/firebase/auth';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { useCountdown } from '@/lib/hooks/use-countdown';
import { ROUTES } from '@/lib/routes';
import { useSessionStore } from '@/stores/session.store';
import { AuthFrame, Badge } from './auth-frame';

const copy = vi.auth.verify;

export function VerifyScreen() {
  const router = useRouter();
  const session = useSessionStore();
  const cooldownSeconds = useConfig(CONFIG.authResendCooldownSeconds);
  const [message, setMessage] = useState<{ tone: 'info' | 'danger'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  // The email was just sent by the sign-up, so the first resend is only allowed after a pause.
  const resend = useCountdown(() => Date.now() + cooldownSeconds * 1000);

  const email = session.status === 'ready' ? session.account.email : null;
  const verified = session.status === 'ready' && session.account.emailVerified;
  const needsAccount = session.status === 'ready' && !email;

  useEffect(() => {
    if (needsAccount) router.replace(ROUTES.register);
    else if (verified) router.replace(ROUTES.home);
  }, [needsAccount, verified, router]);

  if (!email) return null;

  const send = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await sendVerificationEmail();
      resend.start(cooldownSeconds * 1000);
      setMessage({ tone: 'info', text: copy.resent });
    } catch (err) {
      setMessage({ tone: 'danger', text: vi.errors[mapFirebaseError(err).code] });
    } finally {
      setBusy(false);
    }
  };

  const waiting = resend.remainingMs > 0;
  return (
    <AuthFrame centered>
      <Badge>
        <Icon name="mail" size={32} />
      </Badge>
      <h1 className="m-0 text-center text-2xl font-semibold">{copy.title}</h1>
      <p className="text-muted-foreground m-0 text-center text-[15px] leading-relaxed">
        {copy.before} <strong className="text-foreground">{maskEmail(email)}</strong>
        {copy.after}
      </p>
      <p className="text-muted-foreground m-0 text-center text-[13px] leading-normal">
        {copy.note}
      </p>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <ButtonLink href={ROUTES.home} size="lg">
        {copy.start}
      </ButtonLink>
      <Button size="lg" variant="secondary" disabled={waiting || busy} onClick={() => void send()}>
        {waiting
          ? copy.resendIn(formatCountdown(resend.remainingMs).replace(/^0/, ''))
          : copy.resend}
      </Button>
    </AuthFrame>
  );
}
