import { cn } from '@/lib/utils/cn';

interface Props {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** Accessible name; the visible label should be rendered next to it. */
  label: string;
  disabled?: boolean;
}

/** 52×30 toggle inside a 44px-high touch target. */
export function Switch({ checked, onChange, label, disabled = false }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="focus-visible:outline-brand flex h-11 w-[52px] flex-none items-center focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
    >
      <span
        className={cn(
          'flex h-[30px] w-[52px] items-center rounded-full p-[3px] transition-colors',
          checked ? 'bg-brand justify-end' : 'bg-ink-faint justify-start',
        )}
      >
        <span className="size-6 rounded-full bg-white shadow-[0_1px_3px_rgba(30,40,32,0.25)]" />
      </span>
    </button>
  );
}
