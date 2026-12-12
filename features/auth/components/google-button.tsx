import { vi } from '@/lib/copy/vi';

export function GoogleButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="border-border-strong text-foreground focus-visible:outline-focus disabled:text-disabled-foreground bg-surface flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border-[1.5px] text-[15px] font-semibold focus-visible:outline-2 disabled:cursor-not-allowed"
    >
      <span
        aria-hidden="true"
        className="border-muted-foreground flex size-[22px] items-center justify-center rounded-full border-[1.5px] text-xs font-bold"
      >
        G
      </span>
      {vi.auth.google}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="text-muted-foreground flex items-center gap-3 text-xs" aria-hidden="true">
      <span className="bg-muted h-px flex-1" />
      {vi.auth.or}
      <span className="bg-muted h-px flex-1" />
    </div>
  );
}
