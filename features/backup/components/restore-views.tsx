'use client';
import { CARD } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ModalPage } from '@/components/ui/modal-page';
import { Notice } from '@/components/ui/notice';
import { OptionCard, OptionGroup } from '@/components/ui/option-card';
import { StatCard } from '@/components/ui/stat-card';
import { vi } from '@/lib/copy/vi';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { mergeData } from '@/lib/export/merge';
import type { BackupRejection } from '@/lib/export/import';
import type { BackupData, BackupFile } from '@/lib/export/schema';
import { writeBackupData } from '@/lib/repo';
import { useBackupSummary } from '@/stores/backup-summary';
import { refreshSession } from '@/stores/session-actions';

const copy = vi.backup.restoreScreen;
const errorCopy = vi.backup.restoreError;

type Summary = ReturnType<typeof useBackupSummary>;

function rows(s: Summary) {
  return [
    [copy.lessons, String(s?.lessons ?? 0)],
    [copy.points, String(s?.points ?? 0)],
    [copy.streak, copy.days(s?.streak ?? 0)],
  ] as const;
}

function formatDay(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

interface PreviewProps {
  uid: string;
  fileName: string;
  file: BackupFile;
  current: BackupData;
  isAccount: boolean;
  onCancel: () => void;
  onRestored: () => void;
}

/** What the file holds next to what is here now, and how to combine them. Nothing is written until "Khôi phục". */
export function RestorePreview({
  uid,
  fileName,
  file,
  current,
  isAccount,
  onCancel,
  onRestored,
}: PreviewProps) {
  const [choice, setChoice] = useState<'file' | 'merge'>('file');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const here = useBackupSummary(current);
  const inFile = useBackupSummary(file.data);

  const restore = async () => {
    if (busy) return;
    setBusy(true);
    setFailure(null);
    try {
      if (choice === 'merge') {
        await writeBackupData(uid, mergeData(current, file.data, 'newest'), 'upsert');
      } else {
        // Keep this account's own name: the file's name may belong to someone else's copy.
        const keepName = current.profile.displayName;
        await writeBackupData(
          uid,
          { ...file.data, profile: { ...file.data.profile, displayName: keepName } },
          'replace',
        );
      }
      await refreshSession();
      onRestored();
    } catch (err) {
      setFailure(vi.errors[mapFirebaseError(err).code]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalPage>
      <h1 className="text-h1 m-0">{copy.title}</h1>
      <div className={cn(CARD, 'flex items-center gap-3')}>
        <span className="bg-card-selected-bg text-brand-foreground flex size-10 flex-none items-center justify-center rounded-md">
          <Icon name="file" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-label break-all">{fileName}</div>
          <div className="text-muted-foreground text-caption">{copy.valid}</div>
        </div>
        <span className="bg-brand-subtle text-brand-foreground text-overline rounded-full px-2.5 py-0.5">
          {copy.readable}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          title={isAccount ? copy.account : copy.here}
          subtitle={copy.current}
          rows={rows(here)}
        />
        <StatCard
          title={copy.inFile}
          subtitle={formatDay(file.exportedAt)}
          rows={rows(inFile)}
          highlight
        />
      </div>
      <OptionGroup label={copy.title}>
        <OptionCard
          checked={choice === 'file'}
          onSelect={() => setChoice('file')}
          title={copy.useFile}
          description={isAccount ? copy.useFileHintAccount : copy.useFileHint}
        />
        <OptionCard
          checked={choice === 'merge'}
          onSelect={() => setChoice('merge')}
          title={copy.mergeBoth}
          description={copy.mergeBothHint}
        />
      </OptionGroup>
      <Notice tone="warn" className="text-caption bg-transparent p-0">
        {copy.warn}
      </Notice>
      {failure && <Notice tone="danger">{failure}</Notice>}
      <Button size="lg" disabled={busy} onClick={() => void restore()}>
        {busy ? copy.working : copy.submit}
      </Button>
      <Button size="lg" variant="secondary" disabled={busy} onClick={onCancel}>
        {copy.cancel}
      </Button>
    </ModalPage>
  );
}

/** The file could not be used. Says why in plain words and confirms nothing was changed. */
export function RestoreError({
  reason,
  onPick,
  onCancel,
}: {
  reason: BackupRejection;
  onPick: () => void;
  onCancel: () => void;
}) {
  return (
    <ModalPage>
      <h1 className="sr-only">{copy.title}</h1>
      <span className="bg-error-bg text-error mx-auto mt-6 flex size-[72px] items-center justify-center rounded-full">
        <Icon name="alert" size={32} />
      </span>
      <h2 className="text-h3 m-0 text-center">{errorCopy.title}</h2>
      <p className="text-muted-foreground text-body-sm m-0 text-center">{errorCopy.body[reason]}</p>
      <div className={cn(CARD, 'text-body-sm')}>
        <p className="m-0 mb-2 font-semibold">{errorCopy.tryTitle}</p>
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {errorCopy.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </div>
      <p className="text-brand-foreground text-body-sm m-0 flex items-center gap-2 font-medium">
        <Icon name="check" size={16} bold />
        {errorCopy.safe}
      </p>
      <Button size="lg" onClick={onPick}>
        {errorCopy.pick}
      </Button>
      <Button size="lg" variant="secondary" onClick={onCancel}>
        {errorCopy.cancel}
      </Button>
    </ModalPage>
  );
}
