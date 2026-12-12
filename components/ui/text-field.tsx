'use client';
import { useId, useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { Icon } from './icon';

interface Props extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label: string;
  /** Marks the field as invalid and links the message to the input. */
  error?: string;
  /** Labels for the show/hide button of a password field. */
  toggleLabels?: { show: string; hide: string };
  /** Extra content under the input (strength meter, hints). */
  children?: React.ReactNode;
}

const input =
  'transition-colors border-input-border hover:border-input-hover-border focus-visible:outline-input-focus-border h-[52px] w-full rounded-xl border-[1.5px] bg-input-bg px-3.5 text-base text-input-text placeholder:text-input-placeholder disabled:bg-input-disabled-bg focus-visible:outline-2 focus-visible:outline-offset-1';

/** Labelled input in the shape the auth screens use; `type="password"` gets a visibility toggle. */
export function TextField({ label, error, toggleLabels, type = 'text', children, ...rest }: Props) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === 'password';
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      <span className="relative flex">
        <input
          id={id}
          type={isPassword && shown ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(input, isPassword && 'pr-12', error && 'border-input-error-border')}
          {...rest}
        />
        {isPassword && toggleLabels && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? toggleLabels.hide : toggleLabels.show}
            aria-pressed={shown}
            className="text-muted-foreground focus-visible:outline-focus absolute top-0 right-0 flex h-[52px] w-12 items-center justify-center rounded-xl focus-visible:outline-2"
          >
            <Icon name={shown ? 'eyeOff' : 'eye'} />
          </button>
        )}
      </span>
      {error && (
        <p id={`${id}-error`} className="text-error m-0 text-xs">
          {error}
        </p>
      )}
      {children}
    </div>
  );
}
