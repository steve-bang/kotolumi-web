'use client';
import { useEffect, useRef } from 'react';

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

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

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
      className="bg-canvas text-ink m-0 mt-auto w-full max-w-none rounded-t-[28px] p-0 backdrop:bg-black/40 md:m-auto md:w-[440px] md:rounded-[24px]"
    >
      {open && <div className="flex flex-col gap-4 p-5 pb-6 md:p-6">{children}</div>}
    </dialog>
  );
}
