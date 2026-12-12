'use client';
import { useEffect, useState } from 'react';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { useToastStore, type Toast } from '@/stores/toast.store';
import { cn } from '@/lib/utils/cn';
import { Icon } from './icon';

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const durationMs = useConfig(CONFIG.uiToastDurationMs);
  const sticky = toast.tone === 'error' || !!toast.action;
  // Removed from the store only once the exit animation has ended.
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (sticky) return;
    const timer = setTimeout(() => setLeaving(true), durationMs);
    return () => clearTimeout(timer);
  }, [sticky, durationMs]);

  const error = toast.tone === 'error';
  return (
    <div
      role={error ? 'alert' : 'status'}
      onAnimationEnd={(e) => {
        if (leaving && e.target === e.currentTarget) dismiss(toast.id);
      }}
      className={cn(
        'flex items-center gap-2.5 rounded-[14px] border px-3.5 py-3 text-sm leading-snug shadow-[0_6px_18px_var(--overlay-shadow)]',
        error
          ? 'bg-error-bg text-error border-error/30'
          : 'border-brand-subtle bg-card-selected-bg text-brand-foreground',
        leaving ? 'animate-fade-out' : 'animate-fade-slide-up pointer-events-auto',
      )}
    >
      <Icon name={error ? 'alert' : 'check'} />
      <span className="flex-1">{toast.message}</span>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            setLeaving(true);
            toast.action?.run();
          }}
          className="inline-flex min-h-11 items-center font-semibold underline"
        >
          {toast.action.label}
        </button>
      )}
      {sticky && (
        <button
          type="button"
          aria-label={vi.toast.close}
          onClick={() => setLeaving(true)}
          className="-mr-2 inline-flex size-11 flex-none items-center justify-center"
        >
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}

/** Mounted once in the root layout. Sits above the bottom navigation on phones. */
export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-[88px] z-50 flex flex-col gap-2 md:inset-x-auto md:right-6 md:bottom-6 md:w-[360px]">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
