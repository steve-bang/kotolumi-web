'use client';
import { CARD } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ModalPage } from '@/components/ui/modal-page';
import { Notice } from '@/components/ui/notice';
import { TextField } from '@/components/ui/text-field';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { readBackupData } from '@/lib/repo';
import { createBackup, backupFileName, serializeBackup } from '@/lib/export/export';
import { useAsync } from '@/lib/hooks/use-async';
import { ROUTES } from '@/lib/routes';
import { toLocalDate } from '@/lib/time/local-date';
import { downloadText } from '@/lib/utils/download';
import { useBackupSummary } from '@/stores/backup-summary';
import { deleteAccount } from '@/stores/session-actions';
import { useSessionStore } from '@/stores/session.store';
import { ReauthDialog } from './reauth-dialog';

const copy = vi.deleteAccount;

type Ready = Extract<ReturnType<typeof useSessionStore.getState>, { status: 'ready' }>;

export function DeleteScreen() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null;
  return <DeleteContent session={session} />;
}

function DeleteContent({ session }: { session: Ready }) {
  const router = useRouter();
  const recentMinutes = useConfig(CONFIG.authRecentLoginMinutes);
  const backupOn = useConfig(CONFIG.featureBackup);
  const load = useCallback(() => readBackupData(session.uid), [session.uid]);
  const { state } = useAsync(load);
  const summary = useBackupSummary(state.status === 'ready' ? state.data : null);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [needsReauth, setNeedsReauth] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const { isGuest } = session.account;
  const matches = word.trim().toLocaleUpperCase('vi') === copy.word;

  const run = async () => {
    setBusy(true);
    setFailure(null);
    try {
      await deleteAccount();
      router.replace(ROUTES.root);
    } catch (err) {
      const code = mapFirebaseError(err).code;
      if (code === 'AUTH_REQUIRES_RECENT_LOGIN') setNeedsReauth(true);
      else setFailure(vi.errors[code]);
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matches || busy) return;
    // A guest has nothing to re-enter, so is never asked to sign in again.
    const recent = isGuest || Date.now() - session.account.lastSignInMs < recentMinutes * 60_000;
    if (recent) void run();
    else setNeedsReauth(true);
  };

  const downloadFirst = async () => {
    if (state.status !== 'ready') return;
    const at = new Date();
    downloadText(
      backupFileName(toLocalDate(at, session.profile.timeZone)),
      serializeBackup(await createBackup(state.data, at)),
    );
  };

  return (
    <ModalPage>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <span className="bg-error-bg text-error mx-auto mt-2 flex size-[72px] items-center justify-center rounded-full">
          <Icon name="alert" size={32} />
        </span>
        <h1 className="text-h1 m-0 text-center">{isGuest ? copy.guest.title : copy.title}</h1>
        <p className="text-muted-foreground text-body-sm m-0 text-center">{copy.body}</p>
        <div className={cn(CARD, 'text-body-sm')}>
          <p className="m-0 mb-2 font-semibold">{copy.listTitle}</p>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            <li>{copy.progress(summary?.lessons ?? 0, summary?.mastered ?? 0)}</li>
            <li>{copy.points}</li>
            <li>{isGuest ? copy.guest.profile : copy.profile}</li>
          </ul>
        </div>
        {backupOn && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            disabled={state.status !== 'ready'}
            onClick={() => void downloadFirst()}
          >
            <Icon name="download" className="mr-2" />
            {copy.downloadFirst}
          </Button>
        )}
        <TextField
          label={`${copy.confirm} ${copy.word}`}
          value={word}
          onChange={(e) => setWord(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
        />
        {failure && <Notice tone="danger">{failure}</Notice>}
        <Button type="submit" size="lg" variant="danger" disabled={!matches || busy}>
          {busy ? copy.working : isGuest ? copy.guest.submit : copy.submit}
        </Button>
        <Link
          href={isGuest ? ROUTES.settings : ROUTES.account}
          className="text-brand-foreground focus-visible:outline-focus text-body flex h-12 items-center justify-center rounded-md font-semibold focus-visible:outline-2"
        >
          {copy.cancel}
        </Link>
      </form>
      <ReauthDialog
        open={needsReauth}
        onClose={() => setNeedsReauth(false)}
        onConfirmed={() => {
          setNeedsReauth(false);
          void run();
        }}
      />
    </ModalPage>
  );
}
