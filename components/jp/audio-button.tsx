'use client';
import { Icon } from '@/components/ui/icon';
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
        'border-border-brand text-brand-foreground focus-visible:outline-focus bg-surface inline-flex items-center rounded-full border-[1.5px] focus-visible:outline-2 focus-visible:outline-offset-2',
        iconOnly ? 'size-12 justify-center' : 'h-12 gap-2 px-6 text-sm font-semibold',
        className,
      )}
    >
      <Icon name="speak" />
      {!iconOnly && label}
    </button>
  );
}
