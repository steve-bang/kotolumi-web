import { vi } from '@/lib/copy/vi';

/** Sidebar account card. Only the guest state exists until the account screens are built. */
export function AccountCard() {
  return (
    <div className="bg-danger-bg rounded-[14px] p-3.5 text-xs leading-normal text-[#4a4043]">
      <div className="text-ink mb-0.5 text-[13px] font-semibold">{vi.nav.guestTitle}</div>
      {vi.nav.guestBody}
    </div>
  );
}
