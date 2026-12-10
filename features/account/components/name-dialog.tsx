'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Notice } from '@/components/ui/notice';
import { TextField } from '@/components/ui/text-field';
import { vi } from '@/lib/copy/vi';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { setDisplayName } from '@/lib/firebase/auth';
import { syncInBackground, updateProfile } from '@/lib/repo';
import { refreshAccount } from '@/stores/session-actions';
import { updateSessionProfile, useSessionStore } from '@/stores/session.store';

const copy = vi.account;

export function NameDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const session = useSessionStore();
  if (session.status !== 'ready') return null;
  return (
    <Dialog open={open} onClose={onClose} label={copy.name}>
      <NameForm
        initial={session.profile.displayName}
        uid={session.uid}
        profile={session.profile}
        onClose={onClose}
      />
    </Dialog>
  );
}

function NameForm({
  initial,
  uid,
  profile,
  onClose,
}: {
  initial: string;
  uid: string;
  profile: Parameters<typeof updateProfile>[1];
  onClose: () => void;
}) {
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const displayName = name.trim();
    setBusy(true);
    setFailure(null);
    try {
      await setDisplayName(displayName);
      const next = updateProfile(uid, profile, { displayName });
      syncInBackground(next.write);
      updateSessionProfile(next.profile);
      await refreshAccount();
      onClose();
    } catch (err) {
      setFailure(vi.errors[mapFirebaseError(err).code]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void save(e)} className="flex flex-col gap-4">
      <h2 className="m-0 text-xl font-semibold">{copy.name}</h2>
      <TextField
        label={copy.name}
        autoComplete="given-name"
        placeholder={copy.namePlaceholder}
        maxLength={60}
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus
      />
      {failure && <Notice tone="danger">{failure}</Notice>}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? copy.saving : copy.save}
      </Button>
      <Button size="lg" variant="secondary" onClick={onClose}>
        {copy.cancel}
      </Button>
    </form>
  );
}
