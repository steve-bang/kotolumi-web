'use client';
import Link from 'next/link';
import { Timestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ModalPage } from '@/components/ui/modal-page';
import { Notice } from '@/components/ui/notice';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { backupFileName, createBackup, serializeBackup } from '@/lib/export/export';
import { parseBackup, type BackupRejection } from '@/lib/export/import';
import { MAX_BACKUP_BYTES, type BackupData, type BackupFile } from '@/lib/export/schema';
import { useAsync } from '@/lib/hooks/use-async';
import { useNow } from '@/lib/hooks/use-now';
import { readBackupData, syncInBackground, updateProfile } from '@/lib/repo';
import { ROUTES } from '@/lib/routes';
import { formatAgo, formatBytes } from '@/lib/time/format';
import { toLocalDate } from '@/lib/time/local-date';
import { downloadText } from '@/lib/utils/download';
import { cn } from '@/lib/utils/cn';
import { useBackupSummary } from '@/stores/backup-summary';
import { updateSessionProfile, useSessionStore } from '@/stores/session.store';
import { useSyncStatus } from '@/stores/sync-status';
import { RestoreError, RestorePreview } from './restore-views';

const copy = vi.backup;

type Ready = Extract<ReturnType<typeof useSessionStore.getState>, { status: 'ready' }>;

type View =
  | { kind: 'home' }
  | { kind: 'done'; name: string; text: string; bytes: number; time: string; data: BackupData }
  | { kind: 'preview'; name: string; file: BackupFile }
  | { kind: 'error'; reason: BackupRejection };

export function BackupScreen() {
  const session = useSessionStore();
  const enabled = useConfig(CONFIG.featureBackup);
  const router = useRouter();
  useEffect(() => {
    if (!enabled) router.replace(ROUTES.home);
  }, [enabled, router]);
  if (session.status !== 'ready' || !enabled) return null;
  return <BackupLoader session={session} />;
}

function BackupLoader({ session }: { session: Ready }) {
  const load = useCallback(() => readBackupData(session.uid), [session.uid]);
  const { state, retry } = useAsync(load);
  // Lives here: reloading the data below unmounts the content, but the confirmation must stay.
  const [restored, setRestored] = useState(false);
  if (state.status === 'loading')
    return (
      <main aria-busy="true" className="mx-auto flex max-w-[960px] flex-col gap-4 p-5">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </main>
    );
  if (state.status === 'error')
    return <LoadError title={copy.loadFail} error={state.error} onRetry={retry} />;
  return (
    <BackupContent
      key={session.uid}
      session={session}
      data={state.data}
      restored={restored}
      onRestored={() => {
        setRestored(true);
        retry();
      }}
    />
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="border-border bg-surface flex flex-col items-center rounded-xl border px-1 py-2.5 text-center">
      <span className="text-lg font-semibold tabular-nums">{value}</span>
      <span className="text-muted-foreground text-[11px] leading-tight">{label}</span>
    </div>
  );
}

function BackupContent({
  session,
  data,
  restored,
  onRestored,
}: {
  session: Ready;
  data: BackupData;
  restored: boolean;
  onRestored: () => void;
}) {
  const { uid, profile, account } = session;
  const sync = useSyncStatus();
  const now = useNow();
  const summary = useBackupSummary(data);
  const remindOptions = useConfig(CONFIG.backupRemindOptionsDays);
  const remindDefault = useConfig(CONFIG.backupRemindDefaultDays);
  const [view, setView] = useState<View>({ kind: 'home' });
  const [failure, setFailure] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const remindEvery = profile.backup?.remindEveryDays ?? remindDefault;
  const lastBackup = profile.backup?.lastBackupAt?.toDate();

  const saveBackupPrefs = (patch: Partial<NonNullable<typeof profile.backup>>) => {
    const next = updateProfile(uid, profile, { backup: { ...profile.backup, ...patch } });
    syncInBackground(next.write);
    updateSessionProfile(next.profile);
  };

  const make = async () => {
    setFailure(null);
    try {
      const at = new Date();
      const text = serializeBackup(await createBackup(data, at));
      const name = backupFileName(toLocalDate(at, profile.timeZone));
      downloadText(name, text);
      saveBackupPrefs({ lastBackupAt: Timestamp.fromDate(at) });
      setView({
        kind: 'done',
        name,
        text,
        bytes: new TextEncoder().encode(text).length,
        time: new Intl.DateTimeFormat('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: profile.timeZone,
        }).format(at),
        data,
      });
    } catch {
      setFailure(vi.errors.UNKNOWN);
    }
  };

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    setFailure(null);
    if (file.size > MAX_BACKUP_BYTES) {
      setView({ kind: 'error', reason: 'TOO_LARGE' });
      return;
    }
    const result = await parseBackup(await file.text());
    setView(
      result.ok
        ? { kind: 'preview', name: file.name, file: result.file }
        : { kind: 'error', reason: result.reason },
    );
  };

  const pickFile = () => fileInput.current?.click();

  const input = (
    <input
      ref={fileInput}
      type="file"
      accept=".json,application/json"
      data-testid="backup-file"
      aria-label={copy.fileInputLabel}
      className="sr-only"
      tabIndex={-1}
      onChange={(e) => {
        void readFile(e.target.files?.[0]);
        e.target.value = ''; // the same file can be chosen again
      }}
    />
  );

  if (view.kind === 'done') {
    return (
      <ModalPage className="justify-center md:min-h-0">
        <span className="bg-brand-subtle text-brand-foreground mx-auto flex size-[72px] items-center justify-center rounded-full">
          <Icon name="check" size={32} bold />
        </span>
        <h1 className="m-0 text-center text-2xl font-semibold">{copy.done.title}</h1>
        <p className="text-muted-foreground m-0 text-center text-sm leading-normal">
          {copy.done.body}
        </p>
        <div className="border-border bg-surface rounded-2xl border p-4">
          <div className="flex items-center gap-3">
            <span className="bg-card-selected-bg text-brand-foreground flex size-10 flex-none items-center justify-center rounded-[10px]">
              <Icon name="file" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold break-all">{view.name}</div>
              <div className="text-muted-foreground text-xs">
                {copy.done.meta(formatBytes(view.bytes), view.time)}
              </div>
            </div>
          </div>
          <p className="text-muted-foreground border-border m-0 mt-3 border-t pt-3 text-[13px] leading-normal">
            {summary && copy.done.includes(summary.lessons, summary.mastered)}
          </p>
        </div>
        <Button size="lg" onClick={() => setView({ kind: 'home' })}>
          {copy.done.finish}
        </Button>
        <Button size="lg" variant="secondary" onClick={() => downloadText(view.name, view.text)}>
          {copy.done.again}
        </Button>
      </ModalPage>
    );
  }

  if (view.kind === 'preview') {
    return (
      <RestorePreview
        uid={uid}
        fileName={view.name}
        file={view.file}
        current={data}
        isAccount={!account.isGuest}
        onCancel={() => setView({ kind: 'home' })}
        onRestored={onRestored}
      />
    );
  }

  if (view.kind === 'error') {
    return (
      <>
        {input}
        <RestoreError
          reason={view.reason}
          onPick={pickFile}
          onCancel={() => setView({ kind: 'home' })}
        />
      </>
    );
  }

  const synced = !account.isGuest;
  const ago = lastBackup ? formatAgo(lastBackup, new Date(now)) : null;
  const syncAgo = sync.lastSyncedAt ? formatAgo(new Date(sync.lastSyncedAt), new Date(now)) : null;

  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-4 px-4 pt-3 pb-8 md:px-8 md:pt-8">
      {input}
      <header className="flex items-center gap-1">
        <Link
          href={synced ? ROUTES.account : ROUTES.settings}
          aria-label={vi.common.back}
          className="focus-visible:outline-focus -ml-2 flex size-11 items-center justify-center rounded-xl focus-visible:outline-2 md:hidden"
        >
          <Icon name="back" />
        </Link>
        <h1 className="m-0 text-xl font-semibold md:text-[30px] md:leading-tight">
          {synced ? copy.syncedTitle : copy.title}
        </h1>
      </header>

      {restored && <Notice tone="info">{copy.restoreScreen.done}</Notice>}
      {failure && <Notice tone="danger">{failure}</Notice>}

      {synced ? (
        <>
          <Notice tone="info" className="py-3.5">
            <strong className="block text-sm">{copy.autoSync}</strong>
            {syncAgo ? copy.autoSyncBody(syncAgo) : null}
          </Notice>
          <div className="flex max-w-[480px] flex-col gap-3">
            <Button size="lg" onClick={() => void make()}>
              <Icon name="download" className="mr-2" />
              {copy.exportJson}
            </Button>
            <Button size="lg" variant="secondary" onClick={pickFile}>
              {copy.restore}
            </Button>
            <p className="text-muted-foreground m-0 text-[13px] leading-normal">
              {copy.syncedHint}
            </p>
          </div>
        </>
      ) : (
        <>
          <Notice tone="warn" className="py-3.5">
            <strong className="block text-sm">{ago ? copy.last(ago) : copy.never}</strong>
            {copy.warn}
          </Notice>
          <div className="grid gap-4 md:grid-cols-2 md:items-start">
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-4 gap-2">
                <Stat value={summary?.lessons ?? 0} label={copy.stats.lessons} />
                <Stat value={summary?.mastered ?? 0} label={copy.stats.mastered} />
                <Stat value={summary?.points ?? 0} label={copy.stats.points} />
                <Stat value={summary?.streak ?? 0} label={copy.stats.streak} />
              </div>
              <Button size="lg" onClick={() => void make()}>
                <Icon name="download" className="mr-2" />
                {copy.download}
              </Button>
              <Button size="lg" variant="secondary" className="md:hidden" onClick={pickFile}>
                <Icon name="upload" className="mr-2" />
                {copy.restore}
              </Button>
              <section className="border-border bg-surface rounded-[20px] border p-4">
                <h2 className="m-0 text-[15px] font-semibold">{copy.remind}</h2>
                <p className="text-muted-foreground mt-0.5 mb-3 text-xs">{copy.remindHint}</p>
                <div role="group" aria-label={copy.remind} className="grid grid-cols-4 gap-2">
                  {[...remindOptions, 0].map((days) => (
                    <button
                      key={days}
                      type="button"
                      aria-pressed={remindEvery === days}
                      onClick={() => saveBackupPrefs({ remindEveryDays: days })}
                      className={cn(
                        'focus-visible:outline-focus h-11 rounded-xl border-2 text-sm focus-visible:outline-2',
                        remindEvery === days
                          ? 'border-border-brand bg-card-selected-bg font-semibold'
                          : 'border-border bg-surface',
                      )}
                    >
                      {days === 0 ? copy.remindOff : copy.remindDays(days)}
                    </button>
                  ))}
                </div>
              </section>
              <p className="text-muted-foreground m-0 flex gap-2 text-xs leading-normal md:hidden">
                <Icon name="info" size={16} className="mt-px" />
                {copy.tip}
              </p>
            </div>
            <section
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void readFile(e.dataTransfer.files[0]);
              }}
              className={cn(
                'hidden flex-col items-center gap-3 rounded-[20px] border-2 border-dashed p-8 text-center md:flex',
                dragging
                  ? 'border-border-brand bg-brand-subtle'
                  : 'border-border-brand bg-card-selected-bg',
              )}
            >
              <Icon name="upload" size={32} className="text-brand-foreground" />
              <h2 className="m-0 text-[15px] font-semibold">{copy.restore}</h2>
              <Button variant="secondary" onClick={pickFile}>
                {copy.pickFile}
              </Button>
              <p className="text-muted-foreground m-0 text-xs leading-normal">{copy.tip}</p>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
