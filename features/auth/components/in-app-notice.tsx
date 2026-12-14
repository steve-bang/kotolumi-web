'use client';
import { useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/notice';
import { isInAppBrowser } from '@/lib/account/in-app-browser';
import { vi } from '@/lib/copy/vi';

const copy = vi.auth.inApp;
const noSubscribe = () => () => undefined;

/** Shown inside Facebook, Zalo and similar, where Google sign-in is blocked. */
export function InAppNotice() {
  const inApp = useSyncExternalStore(
    noSubscribe,
    () => isInAppBrowser(navigator.userAgent),
    () => false,
  );
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  if (!inApp) return null;

  const copyLink = () =>
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => setState('copied'))
      .catch(() => setState('failed'));

  return (
    <Notice
      tone="warn"
      details={
        <>
          <Button
            variant="secondary"
            className="text-body-sm mt-3 h-11 px-4"
            onClick={() => void copyLink()}
          >
            {state === 'copied' ? copy.copied : copy.copyLink}
          </Button>
          {state === 'failed' && <p className="mt-2 mb-0 break-all">{window.location.href}</p>}
        </>
      }
    >
      {copy.body}
    </Notice>
  );
}
