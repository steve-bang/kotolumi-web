'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Notice } from '@/components/ui/notice';
import { TextField } from '@/components/ui/text-field';
import { vi } from '@/lib/copy/vi';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { reauthenticateWithGoogle, reauthenticateWithPassword } from '@/lib/firebase/auth';
import { useSessionStore } from '@/stores/session.store';

const copy = vi.account.reauth;

interface Props {
  open: boolean;
  onClose: () => void;
  /** Called once the sign-in counts as recent again. */
  onConfirmed: () => void;
}

/**
 * Asks the learner to prove it is them again before a sensitive step (deleting the account).
 * Not in the design canvas yet: it reuses the dialog and field styles until one is drawn.
 */
export function ReauthDialog({ open, onClose, onConfirmed }: Props) {
  const session = useSessionStore();
  const withPassword = session.status === 'ready' && session.account.hasPassword;
  return (
    <Dialog open={open} onClose={onClose} label={copy.title}>
      <ReauthForm withPassword={withPassword} onClose={onClose} onConfirmed={onConfirmed} />
    </Dialog>
  );
}

function ReauthForm({
  withPassword,
  onClose,
  onConfirmed,
}: {
  withPassword: boolean;
  onClose: () => void;
  onConfirmed: () => void;
}) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(undefined);
    setFailure(null);
    try {
      if (withPassword) await reauthenticateWithPassword(password);
      else await reauthenticateWithGoogle();
      onConfirmed();
    } catch (err) {
      const code = mapFirebaseError(err).code;
      if (code === 'AUTH_INVALID') setError(copy.wrong);
      else if (code !== 'AUTH_CANCELLED') setFailure(vi.errors[code]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void confirm(e)} noValidate className="flex flex-col gap-3.5">
      <h2 className="m-0 text-xl font-semibold">{copy.title}</h2>
      <p className="text-muted-foreground m-0 text-sm leading-normal">
        {withPassword ? copy.body : copy.bodyGoogle}
      </p>
      {withPassword && (
        <TextField
          label={vi.auth.password}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={error}
          toggleLabels={{ show: vi.auth.showPassword, hide: vi.auth.hidePassword }}
          autoFocus
        />
      )}
      {failure && <Notice tone="danger">{failure}</Notice>}
      <Button type="submit" size="lg" disabled={busy || (withPassword && !password)}>
        {withPassword ? copy.confirm : copy.google}
      </Button>
      <Button size="lg" variant="secondary" onClick={onClose}>
        {vi.account.cancel}
      </Button>
    </form>
  );
}
