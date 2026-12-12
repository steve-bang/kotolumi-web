import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import { cn } from '@/lib/utils/cn';

/** One bar per lesson step: done (with a tick), current, upcoming. */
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
              current ? 'text-brand-foreground font-semibold' : 'text-muted-foreground font-medium',
            )}
          >
            <span
              className={cn(
                'h-[5px] rounded-full transition-colors duration-(--motion-slower)',
                done ? 'bg-progress' : current ? 'bg-lesson-current' : 'bg-progress-track',
              )}
            />
            {/* One line: the li is a flex column, so the tick and the label need a wrapper. */}
            <span>
              {done && (
                <Icon name="check" size={12} bold label={vi.common.done} className="mr-1 inline" />
              )}
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
