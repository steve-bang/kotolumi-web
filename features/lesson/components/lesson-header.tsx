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
    <header className="border-line bg-surface border-b px-2 pt-2 pb-3 md:px-8 md:pt-3 md:pb-4">
      <div className="mx-auto flex w-full max-w-[820px] flex-col gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onExit}
            aria-label={vi.lesson.exit}
            className="text-ink-muted focus-visible:outline-brand flex size-11 items-center justify-center rounded-xl focus-visible:outline-2"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-ink-muted text-[11px] md:text-xs">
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
                  'h-[5px] rounded-full md:h-1.5',
                  i < stepIndex ? 'bg-brand' : i === stepIndex ? 'bg-brand-light' : 'bg-line',
                )}
              />
              <span
                className={cn(
                  'hidden text-xs md:block',
                  i === stepIndex ? 'text-brand-deep font-semibold' : 'text-ink-muted font-medium',
                )}
              >
                {i < stepIndex ? '✓ ' : ''}
                {step.label}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </header>
  );
}
