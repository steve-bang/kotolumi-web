'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { isInAppBrowser } from '@/lib/account/in-app-browser';
import { vi } from '@/lib/copy/vi';
import { inAppPromptSeen, markInAppPromptSeen } from '@/lib/guest/prompt-storage';
import { useSessionStore } from '@/stores/session.store';
import { PromptHeader } from './prompt-header';

const copy = vi.guestPrompt.inApp;

/**
 * Inside Facebook, Zalo and the like Google sign-in is blocked and progress stays in that web view,
 * so a guest is told once, on the way in, to switch to a real browser.
 */
export function InAppPrompt() {
  const session = useSessionStore();
  const guest = session.status === 'ready' && session.account.isGuest;
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (!guest || inAppPromptSeen() || !isInAppBrowser(navigator.userAgent)) return;
    // Read on the client only: the static page cannot know the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(true);
  }, [guest]);

  // Remembered only once answered: a screen that redirects away must not use up the one showing.
  const close = () => {
    markInAppPromptSeen();
    setOpen(false);
  };
  const copyLink = () =>
    navigator.clipboard
      .writeText(window.location.origin)
      .then(() => setState('copied'))
      .catch(() => setState('failed'));

  if (!guest) return null;
  return (
    <Dialog open={open} onClose={close} label={copy.title}>
      <PromptHeader
        icon="achievement"
        overline={copy.overline}
        title={copy.title}
        body={copy.body}
      />
      <p className="bg-warning-bg text-body-sm m-0 rounded-lg p-4">
        {copy.howBefore} <strong>{copy.howStrong}</strong>
        {copy.howAfter}
      </p>
      {state === 'failed' && (
        <p className="text-body-sm m-0 text-center break-all">{window.location.origin}</p>
      )}
      <Button size="lg" className="flex-none" onClick={() => void copyLink()}>
        {state === 'copied' ? vi.auth.inApp.copied : vi.auth.inApp.copyLink}
      </Button>
      <Button
        variant="secondary"
        size="lg"
        className="text-muted-foreground flex-none border-transparent bg-transparent"
        onClick={close}
      >
        {copy.stay}
      </Button>
    </Dialog>
  );
}
