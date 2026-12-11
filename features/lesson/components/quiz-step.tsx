import { glyphSize } from '@/lib/utils/glyph-size';
import { vi } from '@/lib/copy/vi';
import type { Question } from '@/lib/content/schema';
import { cn } from '@/lib/utils/cn';

interface Props {
  label: string;
  question: Question;
  index: number;
  total: number;
  picked: string | null;
  onPick: (optionCode: string) => void;
}

export function QuizStep({ label, question, index, total, picked, onPick }: Props) {
  const answered = picked !== null;
  const correct = picked === question.answer;
  // Options that show a meaning or a reading are plain text, not big Japanese tiles.
  const text = question.optionShows !== 'ch';

  return (
    <div className="flex flex-col gap-3">
      <div>
        <div className="text-brand-strong text-[11px] font-semibold tracking-[0.08em]">
          {vi.lesson.questionOf(label, index + 1, total)}
        </div>
        <h1 className="mt-1 mb-0 text-xl font-semibold">{question.prompt}</h1>
      </div>

      <div className={cn('mt-1 grid gap-2.5', text ? 'grid-cols-1' : 'grid-cols-2')}>
        {question.options.map((o) => {
          const isPicked = picked === o.code;
          const isAnswer = question.answer === o.code;
          const tag = !answered
            ? ''
            : isPicked && isAnswer
              ? vi.lesson.youPickedRight
              : isPicked
                ? vi.lesson.youPicked
                : isAnswer
                  ? vi.lesson.rightAnswer
                  : '';
          const state = !answered ? 'idle' : isAnswer ? 'right' : isPicked ? 'wrong' : 'idle';
          return (
            <button
              key={o.code}
              type="button"
              disabled={answered}
              onClick={() => onPick(o.code)}
              className={cn(
                'text-ink focus-visible:outline-brand flex flex-col items-center justify-center gap-0.5 rounded-2xl border-2 focus-visible:outline-2 focus-visible:outline-offset-2',
                text ? 'min-h-14 px-4 pt-3.5 pb-1.5' : 'min-h-[104px]',
                state === 'idle' && 'border-line bg-white',
                state === 'right' && 'border-brand-strong bg-success-bg',
                state === 'wrong' && 'border-danger bg-danger-bg',
              )}
            >
              <span
                lang={question.optionShows === 'ch' ? 'ja' : undefined}
                className={cn(
                  'leading-[1.1]',
                  text
                    ? question.optionShows === 'hint'
                      ? 'text-base font-medium'
                      : 'text-lg font-medium'
                    : cn('font-jp', glyphSize(o.ch, 'tile')),
                )}
              >
                {o.ch}
              </span>
              <span
                className={cn(
                  'min-h-4 text-xs font-semibold',
                  state === 'wrong' ? 'text-danger-tag' : 'text-success-ink',
                )}
              >
                {tag}
              </span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          role="status"
          className={cn(
            'mt-1 flex items-start gap-3 rounded-2xl px-4 py-3.5',
            correct ? 'bg-success-bg' : 'bg-danger-bg',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex size-[26px] flex-none items-center justify-center rounded-full',
              correct ? 'bg-brand-strong' : 'bg-danger',
            )}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {correct ? <path d="M5 12l5 5 9-10" /> : <path d="M6 6l12 12M18 6L6 18" />}
            </svg>
          </span>
          <div>
            <div
              className={cn(
                'text-[15px] font-semibold',
                correct ? 'text-success-ink' : 'text-danger-ink',
              )}
            >
              {correct ? vi.lesson.correctTitle : vi.lesson.wrongTitle}
            </div>
            <p
              className={cn(
                'mt-[3px] mb-0 text-[13px] leading-normal',
                correct ? 'text-brand-deep' : 'text-ink',
              )}
            >
              {question.explain}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
