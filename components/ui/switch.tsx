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
      className="focus-visible:outline-focus flex h-11 w-[52px] flex-none items-center focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
    >
      <span
        className={cn(
          'flex h-[30px] w-[52px] items-center rounded-full p-[3px] transition-colors duration-(--motion-normal)',
          checked ? 'bg-primary' : 'bg-tertiary-foreground',
        )}
      >
        <span
          className={cn(
            'bg-button-primary-text size-6 rounded-full shadow-[0_1px_3px_var(--overlay-shadow)] transition-[translate] duration-(--motion-normal)',
            checked && 'translate-x-[22px]',
          )}
        />
      </span>
    </button>
  );
}
