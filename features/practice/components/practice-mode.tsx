import { Icon } from '@/components/ui/icon';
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
    <div className="bg-background fixed inset-0 z-20 flex flex-col overflow-y-auto">
      <div className="max-w-reading mx-auto flex w-full flex-1 flex-col">
        <header className="flex items-center gap-1 py-2 pr-4 pl-2">
          <button
            type="button"
            onClick={onBack}
            aria-label={copy.back}
            className="text-muted-foreground hover:text-foreground focus-visible:outline-focus flex size-11 items-center justify-center focus-visible:outline-2"
          >
            <Icon name="back" />
          </button>
          <div className="text-body font-semibold">{copy.title}</div>
        </header>

        <main className="flex flex-1 flex-col gap-4 px-4 pt-3 pb-2 sm:px-6">
          <div>
            <h1 className="text-h1 m-0">{copy.skill.kana.title}</h1>
            <p className="text-muted-foreground text-body mt-2 mb-0">{copy.modeIntro}</p>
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
            <div className="text-label mb-2">{copy.countGroup}</div>
            <div role="radiogroup" aria-label={copy.countGroup} className="grid grid-cols-3 gap-2">
              {counts.map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={count === n}
                  onClick={() => onCount(n)}
                  className={cn(
                    'text-foreground focus-visible:outline-focus flex h-14 flex-col items-center justify-center rounded-md border-2 focus-visible:outline-2',
                    count === n
                      ? 'border-border-brand bg-card-selected-bg'
                      : 'border-border bg-surface',
                  )}
                >
                  <span className="text-body font-semibold">{copy.countLabel(n)}</span>
                  <span className="text-muted-foreground text-caption">
                    {copy.countTime(estimateMinutes(n, secondsPerQuestion))}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-muted-foreground text-caption m-0">{copy.modeNote(learned)}</p>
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
