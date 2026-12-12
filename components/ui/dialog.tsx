'use client';
import { useRef } from 'react';
import { cn } from '@/lib/utils/cn';
import { useDialogMotion } from './use-dialog-motion';

interface Props {
  open: boolean;
  /** Called for Esc and for a click on the backdrop. */
  onClose: () => void;
  /** Accessible name, usually the visible heading's text. */
  label: string;
  children: React.ReactNode;
}

/**
 * Modal built on the native <dialog>: focus is trapped, Esc closes, and the page behind is inert.
 * A bottom sheet on phones, a centred card on larger screens.
 */
export function Dialog({ open, onClose, label, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  const { rendered, closing } = useDialogMotion(ref, open);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        'bg-background text-foreground shadow-4 backdrop:bg-scrim md:w-form m-0 mt-auto w-full max-w-none rounded-t-2xl p-0 md:m-auto md:rounded-2xl',
        closing
          ? 'animate-fade-out backdrop:animate-fade-out'
          : 'animate-sheet-in md:animate-scale-in backdrop:animate-fade-in',
      )}
    >
      {rendered && (
        <div inert={closing} className="flex flex-col gap-4 p-5 pb-6 md:p-6">
          {children}
        </div>
      )}
    </dialog>
  );
}
