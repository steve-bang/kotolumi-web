import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import { cn } from '@/lib/utils/cn';
import type { Lesson } from '@/lib/content/schema';

interface Props {
  lesson: Lesson;
  stepIndex: number;
  onExit: () => void;
}

export function LessonHeader({ lesson, stepIndex, onExit }: Props) {
  const total = lesson.steps.length;
  return (
    <header className="border-border bg-surface border-b px-2 pt-2 pb-3 md:px-8 md:pt-3 md:pb-4">
      <div className="mx-auto flex w-full max-w-[820px] flex-col gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onExit}
            aria-label={vi.lesson.exit}
            className="text-muted-foreground hover:text-foreground focus-visible:outline-focus flex size-11 items-center justify-center rounded-xl focus-visible:outline-2"
          >
            <Icon name="close" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-muted-foreground text-[11px] md:text-xs">
              {lesson.unit} · {vi.lesson.step(stepIndex + 1, total)}
            </div>
            <div lang="ja" className="font-jp text-[15px] font-semibold md:text-base">
              {lesson.title}
            </div>
          </div>
        </div>
        <ol
          aria-label={vi.lesson.stepsAria}
          className="m-0 flex list-none gap-1 px-2 md:gap-2 md:px-0"
        >
          {lesson.steps.map((step, i) => (
            <li
              key={i}
              className="flex flex-1 flex-col gap-1.5"
              aria-current={i === stepIndex ? 'step' : undefined}
            >
              <span
                className={cn(
                  'h-[5px] rounded-full transition-colors duration-(--motion-slower) md:h-1.5',
                  i < stepIndex
                    ? 'bg-progress'
                    : i === stepIndex
                      ? 'bg-lesson-current'
                      : 'bg-progress-track',
                )}
              />
              <span
                className={cn(
                  'hidden text-xs md:block',
                  i === stepIndex
                    ? 'text-brand-foreground font-semibold'
                    : 'text-muted-foreground font-medium',
                )}
              >
                {i < stepIndex && (
                  <Icon
                    name="check"
                    size={12}
                    bold
                    label={vi.common.done}
                    className="mr-1 inline"
                  />
                )}
                {step.label}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </header>
  );
}
