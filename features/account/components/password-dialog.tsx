'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Notice } from '@/components/ui/notice';
import { TextField } from '@/components/ui/text-field';
import { isAcceptablePassword } from '@/lib/account/credentials';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { changePassword, reauthenticateWithPassword } from '@/lib/firebase/auth';

const copy = vi.account.passwordDialog;
const auth = vi.auth;

export function PasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} label={copy.title}>
      <PasswordForm onClose={onClose} />
    </Dialog>
  );
}

function PasswordForm({ onClose }: { onClose: () => void }) {
  const minLength = useConfig(CONFIG.authPasswordMinLength);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [errors, setErrors] = useState<{ current?: string; next?: string; again?: string }>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const found = {
      current: current ? undefined : auth.passwordRequired,
      next: isAcceptablePassword(next, minLength) ? undefined : auth.register.passwordWeak,
      again: again === next ? undefined : auth.reset.mismatch,
    };
    setErrors(found);
    if (found.current || found.next || found.again) return;
    setBusy(true);
    setFailure(null);
    try {
      // Checking the current password also satisfies Firebase's "recent sign-in" rule.
      await reauthenticateWithPassword(current);
      await changePassword(next);
      setDone(true);
    } catch (err) {
      const code = mapFirebaseError(err).code;
      if (code === 'AUTH_INVALID') setErrors({ current: copy.currentWrong });
      else if (code === 'AUTH_WEAK_PASSWORD') setErrors({ next: vi.errors[code] });
      else setFailure(vi.errors[code]);
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <>
        <h2 className="m-0 text-xl font-semibold">{copy.title}</h2>
        <Notice tone="info">{copy.done}</Notice>
        <Button size="lg" onClick={onClose}>
          {vi.backup.done.finish}
        </Button>
      </>
    );

  return (
    <form onSubmit={(e) => void save(e)} noValidate className="flex flex-col gap-3.5">
      <h2 className="m-0 text-xl font-semibold">{copy.title}</h2>
      <TextField
        label={copy.current}
        type="password"
        autoComplete="current-password"
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
        error={errors.current}
        toggleLabels={{ show: auth.showPassword, hide: auth.hidePassword }}
        autoFocus
      />
      <TextField
        label={copy.next}
        type="password"
        autoComplete="new-password"
        placeholder={auth.register.passwordPlaceholder(minLength)}
        value={next}
        onChange={(e) => setNext(e.target.value)}
        error={errors.next}
        toggleLabels={{ show: auth.showPassword, hide: auth.hidePassword }}
      />
      <TextField
        label={copy.confirm}
        type="password"
        autoComplete="new-password"
        value={again}
        onChange={(e) => setAgain(e.target.value)}
        error={errors.again}
        toggleLabels={{ show: auth.showPassword, hide: auth.hidePassword }}
      />
      {failure && <Notice tone="danger">{failure}</Notice>}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? vi.account.saving : vi.account.save}
      </Button>
      <Button size="lg" variant="secondary" onClick={onClose}>
        {vi.account.cancel}
      </Button>
    </form>
  );
}
