import Image from 'next/image';
import { vi } from '@/lib/copy/vi';

interface Props {
  onClick: () => void;
  disabled?: boolean;
  /** The popup is open or the sign-in is being finished. */
  busy?: boolean;
}

export function GoogleButton({ onClick, disabled, busy }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={busy}
      className="border-border-strong text-foreground focus-visible:outline-focus disabled:text-disabled-foreground bg-surface text-body flex h-12 w-full items-center justify-center gap-3 rounded-md border-[1.5px] font-semibold focus-visible:outline-2 disabled:cursor-not-allowed"
    >
      <Image src="/brand/google-g.svg" alt="" width={20} height={20} />
      {busy ? vi.auth.googleOpening : vi.auth.google}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="text-muted-foreground text-caption flex items-center gap-3" aria-hidden="true">
      <span className="bg-muted h-px flex-1" />
      {vi.auth.or}
      <span className="bg-muted h-px flex-1" />
    </div>
  );
}
