'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import { useOnline } from '@/lib/hooks/use-online';
import { useSyncStatus } from '@/stores/sync-status';

const copy = vi.account.logoutDialog;

interface Props {
  onClose: () => void;
  /** Signs out right away, abandoning whatever has not synced. */
  onForce: () => void;
  /** Signs out once everything has synced. */
  onSynced: () => void;
}

/**
 * Warns that signing out now would lose results that have not reached the server yet.
 * Mount it when the learner asks to sign out with unsynced work; unmount it to dismiss.
 */
export function LogoutDialog({ onClose, onForce, onSynced }: Props) {
  const sync = useSyncStatus();
  const online = useOnline();
  const [waiting, setWaiting] = useState(false);
  // The count the learner saw when asking, so the heading does not fall to 0 while it syncs.
  const [shown] = useState(sync.pending);

  useEffect(() => {
    if (waiting && sync.pending === 0 && online) onSynced();
  }, [waiting, sync.pending, online, onSynced]);

  const count = Math.max(sync.pending, shown);
  return (
    <Dialog open onClose={onClose} label={copy.title(count)}>
      <span className="bg-warn-bg text-warn-ink mx-auto flex size-[72px] items-center justify-center rounded-full">
        <Icon name="refresh" size={32} />
      </span>
      <h2 className="m-0 text-center text-xl font-semibold">{copy.title(count)}</h2>
      <p className="text-ink-muted m-0 text-center text-sm leading-normal">
        {copy.body(count, !online)}
      </p>
      <Button size="lg" disabled={waiting} onClick={() => setWaiting(true)}>
        {waiting ? copy.waiting : copy.wait}
      </Button>
      <Button size="lg" variant="secondary" onClick={onForce}>
        {copy.force}
      </Button>
      <Button
        size="lg"
        variant="secondary"
        className="border-transparent bg-transparent"
        onClick={onClose}
      >
        {copy.cancel}
      </Button>
    </Dialog>
  );
}
