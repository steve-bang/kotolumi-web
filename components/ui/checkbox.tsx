import { cn } from '@/lib/utils/cn';
import { Icon } from './icon';

interface Props {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
  error?: boolean;
}

/** 22px box inside a 44px-high touch row; the native input stays for keyboard and screen readers. */
export function Checkbox({ checked, onChange, children, error }: Props) {
  return (
    <label className="flex min-h-11 items-start gap-2.5 text-[13px] leading-normal">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-invalid={error ? true : undefined}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'peer-focus-visible:outline-focus text-button-primary-text mt-px flex size-[22px] flex-none items-center justify-center rounded-md border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
          checked ? 'bg-primary border-primary' : 'border-input-border bg-surface',
          error && !checked && 'border-error',
        )}
      >
        {checked && <Icon name="check" size={16} bold />}
      </span>
      <span>{children}</span>
    </label>
  );
}
