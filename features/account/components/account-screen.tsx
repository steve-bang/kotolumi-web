'use client';
import { CARD } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ErrorDetails } from '@/components/feedback/error-details';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Notice } from '@/components/ui/notice';
import { initialOf } from '@/lib/account/credentials';
import { vi } from '@/lib/copy/vi';
import { collectErrorReport } from '@/lib/errors/collect-error-report';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { linkGoogleAccount } from '@/lib/firebase/auth';
import { usePasswordAuth } from '@/lib/account/use-password-auth';
import { useNow } from '@/lib/hooks/use-now';
import { ROUTES } from '@/lib/routes';
import { formatAgo } from '@/lib/time/format';
import { logout, refreshAccount } from '@/stores/session-actions';
import { useSessionStore } from '@/stores/session.store';
import { useSyncStatus } from '@/stores/sync-status';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { ActionRow, LinkRow, Section, StaticRow } from './account-parts';
import { LogoutDialog } from './logout-dialog';
import { NameDialog } from './name-dialog';
import { PasswordDialog } from './password-dialog';

const copy = vi.account;

export function AccountScreen() {
  const router = useRouter();
  const session = useSessionStore();
  const sync = useSyncStatus();
  const now = useNow();
  const [dialog, setDialog] = useState<'name' | 'password' | null>(null);
  const [asking, setAsking] = useState(false);
  const [failure, setFailure] = useState<{ message: string; report?: string } | null>(null);

  const backupOn = useConfig(CONFIG.featureBackup);
  const passwordAuth = usePasswordAuth();
  const guest = session.status === 'ready' && session.account.isGuest;
  useEffect(() => {
    if (guest) router.replace(backupOn ? ROUTES.backup : ROUTES.settings);
  }, [guest, backupOn, router]);

  const signOut = useCallback(async () => {
    setFailure(null);
    try {
      await logout();
      router.replace(ROUTES.login);
    } catch (err) {
      setAsking(false);
      setFailure({ message: vi.errors[mapFirebaseError(err).code] });
    }
  }, [router]);

  if (session.status !== 'ready' || session.account.isGuest) return null;
  const { account, profile } = session;
  const name = profile.displayName || account.displayName || account.email?.split('@')[0] || '';

  const linkGoogle = async () => {
    setFailure(null);
    try {
      await linkGoogleAccount();
      await refreshAccount();
    } catch (err) {
      const error = mapFirebaseError(err);
      if (error.code !== 'AUTH_CANCELLED') {
        const report = collectErrorReport(error, 'google-link');
        setFailure({ message: copy.googleFail, report });
      }
    }
  };

  const syncValue =
    sync.state === 'error'
      ? vi.account.syncCard.error
      : sync.state === 'offline'
        ? vi.account.syncCard.offline
        : sync.state === 'syncing'
          ? vi.account.syncCard.syncing
          : sync.lastSyncedAt
            ? copy.syncedAgo(formatAgo(new Date(sync.lastSyncedAt), new Date(now)))
            : copy.neverSynced;

  const logoutButton = (
    <Button
      variant="secondary"
      onClick={() => (sync.pending > 0 ? setAsking(true) : void signOut())}
      className="text-body-sm h-11 px-4"
    >
      {copy.logout}
    </Button>
  );

  return (
    <main className="max-w-dashboard mx-auto flex flex-col gap-4 px-4 pt-3 pb-8 sm:gap-5 sm:px-6 sm:pt-6 lg:gap-6 lg:px-8 lg:pt-8">
      <header className="flex items-center gap-1">
        <Link
          href={ROUTES.settings}
          aria-label={vi.common.back}
          className="focus-visible:outline-focus -ml-2 flex size-11 items-center justify-center rounded-md focus-visible:outline-2 md:hidden"
        >
          <Icon name="back" />
        </Link>
        <h1 className="text-h1 m-0">{copy.title}</h1>
      </header>

      {failure && (
        <Notice
          tone="danger"
          details={failure.report && <ErrorDetails key={failure.report} report={failure.report} />}
        >
          {failure.message}
        </Notice>
      )}

      <section aria-label={copy.title} className={cn(CARD, 'flex items-center gap-4')}>
        <span
          aria-hidden="true"
          className="bg-brand-subtle text-brand-foreground text-h3 flex size-14 flex-none items-center justify-center rounded-full"
        >
          {initialOf(name, account.email)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-h5 truncate">{name || copy.guestName}</div>
          <div className="text-muted-foreground text-body-sm truncate">{account.email}</div>
          {account.emailVerified ? (
            <span className="bg-brand-subtle text-brand-foreground text-overline mt-2 inline-block rounded-full px-2.5 py-0.5">
              {copy.verified}
            </span>
          ) : (
            <Link
              href={ROUTES.verify}
              className="bg-warning-bg text-warning text-overline mt-2 inline-block rounded-full px-2.5 py-0.5"
            >
              {copy.unverified}
            </Link>
          )}
        </div>
        <div className="hidden md:block">{logoutButton}</div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <div className="flex flex-col gap-4">
          <Section title={copy.info}>
            <ActionRow label={copy.name} value={name} onClick={() => setDialog('name')} />
            <StaticRow label={copy.email} value={account.email ?? ''} />
          </Section>
          <Section title={copy.login}>
            {account.hasPassword ? (
              <ActionRow
                label={copy.password}
                value={copy.changePassword}
                onClick={() => setDialog('password')}
              />
            ) : (
              passwordAuth && (
                <StaticRow label={copy.password} value={copy.passwordDialog.noPassword} />
              )
            )}
            {account.hasGoogle ? (
              <StaticRow label={copy.google} value={copy.linked} />
            ) : (
              <ActionRow label={copy.google} value={copy.link} onClick={() => void linkGoogle()} />
            )}
          </Section>
        </div>
        <div className="flex flex-col gap-4">
          <Section title={copy.data}>
            {backupOn ? (
              <>
                <LinkRow label={copy.sync} value={syncValue} href={ROUTES.backup} />
                <LinkRow label={copy.export} value={copy.exportHint} href={ROUTES.backup} />
              </>
            ) : (
              <StaticRow label={copy.sync} value={syncValue} />
            )}
          </Section>
          <Section className="md:hidden">
            <ActionRow
              label={copy.logout}
              chevron={false}
              onClick={() => (sync.pending > 0 ? setAsking(true) : void signOut())}
            />
            <LinkRow
              label={copy.delete}
              tone="danger"
              chevron={false}
              href={ROUTES.deleteAccount}
            />
          </Section>
          <Section title={copy.danger} className="hidden md:block">
            <LinkRow
              label={copy.delete}
              tone="danger"
              chevron={false}
              href={ROUTES.deleteAccount}
            />
          </Section>
        </div>
      </div>

      <NameDialog open={dialog === 'name'} onClose={() => setDialog(null)} />
      <PasswordDialog open={dialog === 'password'} onClose={() => setDialog(null)} />
      <LogoutDialog
        open={asking}
        onClose={() => setAsking(false)}
        onForce={() => void signOut()}
        onSynced={() => void signOut()}
      />
    </main>
  );
}
