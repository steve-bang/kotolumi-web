import { Button } from '@/components/ui/button';
import { OptionCard, OptionGroup } from '@/components/ui/option-card';
import { vi } from '@/lib/copy/vi';
import { PRACTICE_MODES, estimateMinutes, type PracticeMode } from '@/lib/practice/questions';
import { cn } from '@/lib/utils/cn';

const copy = vi.practice;

interface Props {
  mode: PracticeMode;
  count: number;
  counts: readonly number[];
  secondsPerQuestion: number;
  learned: number;
  onMode: (m: PracticeMode) => void;
  onCount: (n: number) => void;
  onBack: () => void;
  onStart: () => void;
}

/** Pick the kind of practice and the number of questions. */
export function PracticeMode({
  mode,
  count,
  counts,
  secondsPerQuestion,
  learned,
  onMode,
  onCount,
  onBack,
  onStart,
}: Props) {
  return (
    <div className="bg-canvas fixed inset-0 z-20 flex flex-col overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[560px] flex-1 flex-col">
        <header className="flex items-center gap-1 py-2 pr-4 pl-2">
          <button
            type="button"
            onClick={onBack}
            aria-label={copy.back}
            className="text-ink-muted focus-visible:outline-brand flex size-11 items-center justify-center focus-visible:outline-2"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className="text-base font-semibold">{copy.title}</div>
        </header>

        <main className="flex flex-1 flex-col gap-4 px-5 pt-3 pb-2">
          <div>
            <h1 className="m-0 text-[26px] leading-tight font-bold tracking-tight">
              {copy.skill.kana.title}
            </h1>
            <p className="text-ink-muted mt-2 mb-0 text-[15px] leading-relaxed">{copy.modeIntro}</p>
          </div>

          <OptionGroup label={copy.modeGroup}>
            {PRACTICE_MODES.map((m) => (
              <OptionCard
                key={m}
                checked={mode === m}
                onSelect={() => onMode(m)}
                title={copy.mode[m].title}
                description={copy.mode[m].desc}
                badge={m === 'listen' ? copy.recommended : undefined}
              />
            ))}
          </OptionGroup>

          <div>
            <div className="mb-2 text-sm font-semibold">{copy.countGroup}</div>
            <div role="radiogroup" aria-label={copy.countGroup} className="grid grid-cols-3 gap-2">
              {counts.map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={count === n}
                  onClick={() => onCount(n)}
                  className={cn(
                    'text-ink focus-visible:outline-brand flex h-14 flex-col items-center justify-center rounded-xl border-2 focus-visible:outline-2',
                    count === n ? 'border-brand bg-brand-soft' : 'border-line bg-white',
                  )}
                >
                  <span className="text-base font-semibold">{copy.countLabel(n)}</span>
                  <span className="text-ink-muted text-[11px]">
                    {copy.countTime(estimateMinutes(n, secondsPerQuestion))}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-ink-muted m-0 text-xs leading-normal">{copy.modeNote(learned)}</p>
        </main>

        <footer className="px-4 pt-3 pb-6">
          <Button size="lg" onClick={onStart}>
            {copy.startCount(count)}
          </Button>
        </footer>
      </div>
    </div>
  );
}
