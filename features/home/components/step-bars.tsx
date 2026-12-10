import { vi } from '@/lib/copy/vi';
import { cn } from '@/lib/utils/cn';

/** One bar per lesson step: done (with ✓), current, upcoming. */
export function StepBars({ labels, stepIndex }: { labels: string[]; stepIndex: number }) {
  return (
    <ol aria-label={vi.lesson.stepsAria} className="m-0 mt-0.5 flex list-none gap-1 p-0">
      {labels.map((label, i) => {
        const done = i < stepIndex;
        const current = i === stepIndex;
        return (
          <li
            key={label}
            className={cn(
              'flex flex-1 flex-col gap-[5px] text-[10px]',
              current ? 'text-brand-deep font-semibold' : 'text-ink-muted font-medium',
            )}
          >
            <span
              className={cn(
                'h-[5px] rounded-full',
                done ? 'bg-brand' : current ? 'bg-brand-light' : 'bg-line',
              )}
            />
            {done ? `✓ ${label}` : label}
          </li>
        );
      })}
    </ol>
  );
}
