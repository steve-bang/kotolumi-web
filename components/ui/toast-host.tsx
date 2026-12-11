'use client';
import { useEffect } from 'react';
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

  useEffect(() => {
    if (sticky) return;
    const timer = setTimeout(() => dismiss(toast.id), durationMs);
    return () => clearTimeout(timer);
  }, [sticky, durationMs, dismiss, toast.id]);

  const error = toast.tone === 'error';
  return (
    <div
      role={error ? 'alert' : 'status'}
      className={cn(
        'pointer-events-auto flex items-center gap-2.5 rounded-[14px] border px-3.5 py-3 text-sm leading-snug shadow-[0_6px_18px_rgba(30,40,32,.12)]',
        error
          ? 'bg-danger-bg text-danger-ink border-[#e3bdba]'
          : 'border-brand-tint bg-brand-soft text-brand-deep',
      )}
    >
      <Icon name={error ? 'alert' : 'check'} size={18} className="flex-none" />
      <span className="flex-1">{toast.message}</span>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            dismiss(toast.id);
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
          onClick={() => dismiss(toast.id)}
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
