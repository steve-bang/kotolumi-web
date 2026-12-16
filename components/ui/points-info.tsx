'use client';
import { useState } from 'react';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { levelFor } from '@/lib/journey/levels';
import { cn } from '@/lib/utils/cn';
import { Button } from './button';
import { Dialog } from './dialog';
import { Icon } from './icon';
import { ProgressBar } from './progress-bar';

const copy = vi.pointsInfo;

interface Props {
  /** Total points, to show the current level. Without it the dialog only explains the rules. */
  points?: number;
  /** Visible text of the button, such as "+30 điểm". */
  children: React.ReactNode;
  className?: string;
}

/** A label that opens the points and levels explanation. Always at least 44px to touch. */
export function PointsInfoButton({ points, children, className }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        title={copy.open}
        className={cn(
          'text-body-sm focus-visible:outline-focus relative inline-flex h-9 items-center gap-1 rounded-full font-medium focus-visible:outline-2 focus-visible:outline-offset-2',
          'before:absolute before:inset-x-0 before:-inset-y-1',
          className,
        )}
      >
        <span>{children}</span>
        <Icon name="info" size={16} />
        <span className="sr-only">{copy.open}</span>
      </button>
      <PointsInfoDialog open={open} onClose={() => setOpen(false)} points={points} />
    </>
  );
}

export function PointsInfoDialog({
  open,
  onClose,
  points,
}: {
  open: boolean;
  onClose: () => void;
  points?: number;
}) {
  const perLesson = useConfig(CONFIG.pointsPerLesson);
  const perReview = useConfig(CONFIG.pointsPerReviewItem);
  const perPractice = useConfig(CONFIG.pointsPerPracticeAnswer);
  const perLevel = useConfig(CONFIG.pointsPerLevel);
  const status = points === undefined ? null : levelFor(points, perLevel);
  const inLevel = status ? perLevel - status.toNext : 0;
  const ways = [
    { label: copy.perLesson, n: perLesson },
    { label: copy.perReview, n: perReview },
    { label: copy.perPractice, n: perPractice },
  ];

  return (
    <Dialog open={open} onClose={onClose} label={copy.title}>
      <div className="flex items-start gap-3">
        <h2 className="text-h3 m-0 flex-1">{copy.title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="text-muted-foreground focus-visible:outline-focus -m-2 flex size-11 items-center justify-center rounded-md focus-visible:outline-2"
        >
          <Icon name="close" size={20} />
        </button>
      </div>
      <p className="text-muted-foreground text-body-sm m-0 -mt-2">{copy.intro}</p>

      {status && points !== undefined && (
        <div className="border-border bg-subtle flex flex-col gap-2 rounded-xl border p-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-h3">{copy.level(status.level)}</span>
            <span className="text-brand-foreground text-label">{copy.total(points)}</span>
          </div>
          <ProgressBar
            value={(inLevel / perLevel) * 100}
            label={copy.progressAria(status.level + 1)}
            minVisible
          />
          <div className="text-muted-foreground text-caption flex flex-wrap justify-between gap-x-3">
            <span>{copy.inLevel(inLevel, perLevel)}</span>
            <span>{copy.toNext(status.toNext, status.level + 1)}</span>
          </div>
        </div>
      )}

      <section aria-label={copy.waysTitle}>
        <h3 className="text-label m-0 mb-1">{copy.waysTitle}</h3>
        <ul className="m-0 list-none p-0">
          {ways.map((w) => (
            <li
              key={w.label}
              className="border-border text-body-sm flex min-h-12 items-center justify-between gap-3 border-t py-2 last:border-b"
            >
              <span>{w.label}</span>
              <span className="text-brand-foreground text-label whitespace-nowrap">
                {copy.plus(w.n)}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground text-caption m-0 mt-3">{copy.note(perLevel)}</p>
      </section>

      <Button size="lg" onClick={onClose}>
        {copy.understood}
      </Button>
    </Dialog>
  );
}
