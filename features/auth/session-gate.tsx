'use client';
import { useEffect } from 'react';
import { vi } from '@/lib/copy/vi';
import { Button } from '@/components/ui/button';
import { SyncErrorBanner } from '@/components/feedback/sync-error-banner';
import { Skeleton } from '@/components/feedback/skeleton';
import { useSessionStore } from '@/stores/session.store';
import { bootstrapSession } from '@/stores/session-bootstrap';
import { SessionExpiredScreen } from './components/session-expired-screen';

/** Renders children once a (guest or signed-in) user and profile exist. */
export function SessionGate({ children }: { children: React.ReactNode }) {
  const state = useSessionStore();

  useEffect(() => {
    void bootstrapSession();
  }, []);

  if (state.status === 'ready') {
    return (
      <>
        {children}
        <SyncErrorBanner />
      </>
    );
  }
  if (state.status === 'error') {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert" className="text-muted-foreground">
          {vi.errors[state.error.code]}
        </p>
        <Button onClick={() => void bootstrapSession()}>{vi.common.retry}</Button>
      </main>
    );
  }
  return (
    <>
      <main aria-busy="true" className="mx-auto flex min-h-dvh max-w-[560px] flex-col gap-3.5 p-4">
        <Skeleton className="h-2 w-full" />
        <Skeleton className="mt-1.5 h-6 w-3/5" />
        <Skeleton className="h-40 w-full rounded-[20px]" />
      </main>
      {state.status === 'expired' && <SessionExpiredScreen />}
    </>
  );
}
