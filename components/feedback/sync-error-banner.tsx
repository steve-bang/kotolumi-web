'use client';
import { vi } from '@/lib/copy/vi';
import { clearSyncError } from '@/lib/repo';
import { useSyncStatus } from '@/stores/sync-status';
import { Icon } from '@/components/ui/icon';

/**
 * Tells the learner, on every screen, that a write was rejected by the server. Progress is still
 * on the device, so it never blocks anything. It comes back on the next failed write.
 */
export function SyncErrorBanner() {
  const { state } = useSyncStatus();
  if (state !== 'error') return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center p-3">
      <div
        role="alert"
        className="bg-danger-bg text-danger-ink pointer-events-auto flex w-full max-w-[560px] items-center gap-2.5 rounded-[14px] border border-[#e3bdba] py-2 pr-3 pl-3.5 text-sm leading-snug shadow-[0_6px_18px_rgba(30,40,32,.12)]"
      >
        <Icon name="alert" size={18} className="flex-none" />
        <span className="flex-1">{vi.syncFailed.message}</span>
        <button
          type="button"
          onClick={clearSyncError}
          className="-mr-1 inline-flex min-h-11 flex-none items-center px-1 font-semibold underline"
        >
          {vi.syncFailed.dismiss}
        </button>
      </div>
    </div>
  );
}
