'use client';
import Link from 'next/link';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { clearSyncError } from '@/lib/repo';
import { vi } from '@/lib/copy/vi';
import { useNow } from '@/lib/hooks/use-now';
import { ROUTES } from '@/lib/routes';
import { formatAgo } from '@/lib/time/format';
import { useSessionStore } from '@/stores/session.store';
import { useSyncStatus } from '@/stores/sync-status';
import { cn } from '@/lib/utils/cn';

const guest = vi.nav;
const copy = vi.account.syncCard;

const link =
  'text-brand-foreground focus-visible:outline-focus mt-2.5 inline-flex min-h-8 items-center text-xs font-semibold underline focus-visible:outline-2';

function Card({
  tone,
  title,
  body,
  children,
}: {
  tone: 'info' | 'danger' | 'ok' | 'warn';
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'text-foreground rounded-[14px] p-3.5 text-xs leading-normal',
        tone === 'info' && 'bg-subtle',
        tone === 'danger' && 'bg-error-bg',
        tone === 'ok' && 'bg-success-bg',
        tone === 'warn' && 'bg-warning-bg',
      )}
    >
      <div className="text-foreground mb-0.5 text-[13px] font-semibold">{title}</div>
      {body}
      <div>{children}</div>
    </div>
  );
}

/** Sidebar card: invites a guest to sign up, shows an account's sync state. */
export function AccountCard() {
  const session = useSessionStore();
  const sync = useSyncStatus();
  const backupOn = useConfig(CONFIG.featureBackup);
  const now = useNow();
  if (session.status !== 'ready') return null;

  if (session.account.isGuest) {
    return (
      <Card tone="info" title={guest.guestTitle} body={guest.guestBody}>
        <Link href={ROUTES.register} className={link}>
          {copy.createAccount}
        </Link>
      </Card>
    );
  }
  if (sync.state === 'error') {
    return (
      <Card tone="danger" title={copy.error} body={copy.errorBody}>
        <button type="button" onClick={clearSyncError} className={`${link} bg-transparent`}>
          {copy.retry}
        </button>
      </Card>
    );
  }
  if (sync.state === 'offline') {
    return (
      <Card tone="warn" title={copy.offline} body={copy.offlineBody}>
        {backupOn && (
          <Link href={ROUTES.backup} className={link}>
            {copy.details}
          </Link>
        )}
      </Card>
    );
  }
  if (sync.state === 'syncing') {
    return (
      <Card tone="ok" title={copy.syncing} body={copy.syncingBody}>
        {backupOn && (
          <Link href={ROUTES.backup} className={link}>
            {copy.details}
          </Link>
        )}
      </Card>
    );
  }
  const ago = sync.lastSyncedAt ? formatAgo(new Date(sync.lastSyncedAt), new Date(now)) : null;
  return (
    <Card tone="ok" title={copy.synced} body={ago ? copy.syncedBody(ago) : ''}>
      <Link href={ROUTES.account} className={link}>
        {copy.manage}
      </Link>
    </Card>
  );
}
