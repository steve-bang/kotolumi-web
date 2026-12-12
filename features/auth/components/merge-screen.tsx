'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { Button, ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ModalPage } from '@/components/ui/modal-page';
import { Notice } from '@/components/ui/notice';
import { OptionCard, OptionGroup } from '@/components/ui/option-card';
import { StatCard } from '@/components/ui/stat-card';
import { vi } from '@/lib/copy/vi';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { mergeData } from '@/lib/export/merge';
import { readPendingMerge } from '@/lib/export/pending-merge';
import type { BackupData } from '@/lib/export/schema';
import { useAsync } from '@/lib/hooks/use-async';
import { readBackupData } from '@/lib/repo';
import { ROUTES } from '@/lib/routes';
import { useBackupSummary } from '@/stores/backup-summary';
import { resolveMerge, type MergeChoice } from '@/stores/session-actions';
import { useSessionStore } from '@/stores/session.store';
import { Badge } from './auth-frame';

const copy = vi.merge;

function Merged({ data, email }: { data: BackupData; email: string }) {
  const summary = useBackupSummary(data);
  return (
    <ModalPage className="items-stretch justify-center md:min-h-0">
      <Badge>
        <Icon name="check" size={32} bold />
      </Badge>
      <h1 className="m-0 text-center text-2xl font-semibold">{copy.done.title}</h1>
      {summary && (
        <p className="text-muted-foreground m-0 text-center text-[15px] leading-relaxed">
          {copy.done.bodyBefore(summary.lessons, summary.points, summary.streak)}{' '}
          <strong className="text-foreground">{email}</strong>.
        </p>
      )}
      <ButtonLink href={ROUTES.home} size="lg">
        {copy.done.cta}
      </ButtonLink>
    </ModalPage>
  );
}

function rowsOf(summary: ReturnType<typeof useBackupSummary>) {
  return [
    [copy.lessons, String(summary?.lessons ?? 0)],
    [copy.points, String(summary?.points ?? 0)],
    [copy.streak, copy.days(summary?.streak ?? 0)],
  ] as const;
}

function Chooser({
  guest,
  account,
  email,
}: {
  guest: BackupData;
  account: BackupData;
  email: string;
}) {
  const [choice, setChoice] = useState<MergeChoice>('merge');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [result, setResult] = useState<BackupData | null>(null);
  const guestSummary = useBackupSummary(guest);
  const accountSummary = useBackupSummary(account);

  if (result) return <Merged data={result} email={email} />;

  const apply = async () => {
    if (busy) return;
    setBusy(true);
    setFailure(null);
    try {
      await resolveMerge(choice);
      setResult(
        choice === 'merge'
          ? mergeData(account, guest, 'best')
          : choice === 'account'
            ? account
            : guest,
      );
    } catch (err) {
      setFailure(vi.errors[mapFirebaseError(err).code]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalPage>
      <header>
        <h1 className="m-0 text-2xl font-semibold">{copy.title}</h1>
        <p className="text-muted-foreground mt-1.5 mb-0 text-sm leading-normal">{copy.body}</p>
      </header>
      <div className="grid grid-cols-2 gap-2.5">
        <StatCard title={copy.device} subtitle={copy.guest} rows={rowsOf(guestSummary)} />
        <StatCard title={copy.account} subtitle={email} rows={rowsOf(accountSummary)} highlight />
      </div>
      <OptionGroup label={copy.title}>
        <OptionCard
          checked={choice === 'merge'}
          onSelect={() => setChoice('merge')}
          title={copy.both}
          description={copy.bothHint}
        />
        <OptionCard
          checked={choice === 'account'}
          onSelect={() => setChoice('account')}
          title={copy.useAccount}
          description={copy.useAccountHint}
        />
        <OptionCard
          checked={choice === 'guest'}
          onSelect={() => setChoice('guest')}
          title={copy.useDevice}
          description={copy.useDeviceHint}
        />
      </OptionGroup>
      <Notice tone="warn" className="bg-transparent p-0 text-xs">
        {copy.warn}
      </Notice>
      {failure && <Notice tone="danger">{failure}</Notice>}
      <Button size="lg" disabled={busy} onClick={() => void apply()}>
        {busy ? copy.working : copy.submit}
      </Button>
    </ModalPage>
  );
}

/** After signing in to an account while the guest had progress too: choose what to keep. */
export function MergeScreen() {
  const router = useRouter();
  const session = useSessionStore();
  const uid = session.status === 'ready' ? session.uid : '';
  const email = session.status === 'ready' ? (session.account.email ?? '') : '';
  const [guest] = useState(readPendingMerge);

  useEffect(() => {
    if (!guest) router.replace(ROUTES.home);
  }, [guest, router]);

  const load = useCallback(() => readBackupData(uid), [uid]);
  const { state, retry } = useAsync(load);

  if (!guest) return null;
  if (state.status === 'loading')
    return (
      <ModalPage>
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </ModalPage>
    );
  if (state.status === 'error')
    return <LoadError title={copy.title} error={state.error} onRetry={retry} />;
  return <Chooser guest={guest} account={state.data} email={email} />;
}
