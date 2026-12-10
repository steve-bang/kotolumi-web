'use client';
import { useSyncExternalStore } from 'react';
import { canSpeak, pronounce } from '@/lib/audio/speak';
import { cn } from '@/lib/utils/cn';

const subscribeNever = () => () => {};

interface Props {
  text: string;
  audio?: string;
  label: string;
  className?: string;
  /** Round icon-only button (the label becomes its accessible name). */
  iconOnly?: boolean;
}

export function AudioButton({ text, audio, label, className, iconOnly = false }: Props) {
  // Server snapshot is false so markup matches on hydration; the client then re-checks.
  const supported = useSyncExternalStore(subscribeNever, canSpeak, () => false);
  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={() => pronounce({ text, audio })}
      aria-label={iconOnly ? label : undefined}
      className={cn(
        'border-brand text-brand-deep focus-visible:outline-brand inline-flex items-center rounded-full border-[1.5px] bg-white focus-visible:outline-2 focus-visible:outline-offset-2',
        iconOnly ? 'size-12 justify-center' : 'h-12 gap-2 px-6 text-sm font-semibold',
        className,
      )}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
      </svg>
      {!iconOnly && label}
    </button>
  );
}
