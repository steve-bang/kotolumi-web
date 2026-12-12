'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { startFreshGuest } from '@/stores/session-bootstrap';

const copy = vi.auth.expired;

/**
 * Shown when the signed-in account loses its session (token revoked, password changed elsewhere).
 * Both ways out start a fresh guest session, since the account's data lives on the server.
 */
export function SessionExpiredScreen() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const leave = async (to: string) => {
    setBusy(true);
    await startFreshGuest();
    router.replace(to);
  };

  return (
    <div className="bg-scrim fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="expired-title"
        aria-describedby="expired-body"
        className="bg-background flex w-full flex-col gap-3 rounded-t-[28px] p-5 pb-6 md:max-w-[440px] md:rounded-[24px] md:p-6"
      >
        <h1 id="expired-title" className="m-0 text-xl font-semibold">
          {copy.title}
        </h1>
        <p id="expired-body" className="text-muted-foreground m-0 text-sm leading-normal">
          {copy.body}
        </p>
        <Button size="lg" disabled={busy} onClick={() => void leave(ROUTES.login)}>
          {copy.signIn}
        </Button>
        <Button
          size="lg"
          variant="secondary"
          disabled={busy}
          onClick={() => void leave(ROUTES.home)}
        >
          {copy.later}
        </Button>
      </div>
    </div>
  );
}
