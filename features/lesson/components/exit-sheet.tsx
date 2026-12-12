'use client';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useDialogMotion } from '@/components/ui/use-dialog-motion';
import { cn } from '@/lib/utils/cn';
import { vi } from '@/lib/copy/vi';

interface Props {
  open: boolean;
  /** "bước 2: Ghi nhớ" shown in the body. */
  resumeStep: { n: number; label: string };
  onKeepLearning: () => void;
  onLeave: () => void;
}

/** Native <dialog>: gives focus trapping, Esc-to-close and an inert background for free. */
export function ExitSheet({ open, resumeStep, onKeepLearning, onLeave }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  const { closing } = useDialogMotion(ref, open);

  return (
    <dialog
      ref={ref}
      aria-labelledby="exit-title"
      onClose={onKeepLearning}
      onCancel={(e) => {
        e.preventDefault();
        onKeepLearning();
      }}
      className={cn(
        'backdrop:bg-scrim m-0 mt-auto w-full max-w-none bg-transparent p-0 open:flex open:flex-col',
        closing ? 'animate-fade-out backdrop:animate-fade-out' : 'backdrop:animate-fade-in',
      )}
    >
      <div className="bg-surface animate-sheet-in max-w-reading mx-auto flex w-full flex-col gap-3 rounded-t-2xl px-5 pt-6 pb-8">
        <div className="bg-border-strong h-1 w-11 self-center rounded-full" aria-hidden="true" />
        <h2 id="exit-title" className="text-h4 mt-1 mb-0">
          {vi.lesson.exitTitle}
        </h2>
        <p className="text-muted-foreground text-body-sm m-0">
          {vi.lesson.exitBody(resumeStep.n, resumeStep.label)}
        </p>
        <Button size="lg" onClick={onKeepLearning}>
          {vi.lesson.keepLearning}
        </Button>
        <Button size="lg" variant="secondary" onClick={onLeave} className="text-body">
          {vi.lesson.leave}
        </Button>
      </div>
    </dialog>
  );
}
