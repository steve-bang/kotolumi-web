import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { PointsInfoButton } from '@/components/ui/points-info';
import type { CharIndex } from '@/lib/content/schema';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { formatClock } from '@/lib/time/format';
import type { PracticeOutcome } from './practice-session';

const copy = vi.practice;

interface Props {
  outcome: PracticeOutcome;
  chars: CharIndex['chars'];
  onAgain: () => void;
  onHub: () => void;
}

/** Score, three numbers, and the characters that were missed (already queued for review). */
export function PracticeResult({ outcome, chars, onAgain, onHub }: Props) {
  const percent = Math.round((outcome.correct / outcome.total) * 100);
  const stats = [
    { v: `${percent}%`, l: copy.stat.accuracy },
    { v: formatClock(outcome.seconds), l: copy.stat.time },
    { v: String(outcome.missed.length), l: copy.stat.missed },
  ];

  return (
    <div className="bg-background fixed inset-0 z-20 flex flex-col overflow-y-auto">
      <main className="max-w-reading mx-auto flex w-full flex-1 flex-col gap-4 px-4 pt-8 pb-2 sm:px-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="bg-card-selected-bg border-border-brand flex size-[120px] flex-col items-center justify-center rounded-full border-[6px]">
            <span className="text-display">
              {outcome.correct}/{outcome.total}
            </span>
            <span className="text-muted-foreground text-caption mt-0.5">{copy.resultOf}</span>
          </div>
          <h1 className="text-h1 m-0 mt-3">{copy.resultTitle(percent)}</h1>
          <p className="text-muted-foreground text-body-sm m-0">{copy.resultBody(percent)}</p>
          {outcome.points > 0 && (
            <PointsInfoButton className="bg-achievement-bg text-achievement-text mt-2 px-3">
              {copy.points(outcome.points)}
            </PointsInfoButton>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div
              key={s.l}
              className="border-border bg-surface rounded-lg border px-2 py-3 text-center"
            >
              <div className="text-h5">{s.v}</div>
              <div className="text-muted-foreground text-caption mt-0.5">{s.l}</div>
            </div>
          ))}
        </div>

        {outcome.missed.length > 0 && (
          <section
            aria-label={copy.missedAria}
            className="border-border bg-surface rounded-xl border px-4 py-3"
          >
            <div className="text-label">{copy.missedTitle}</div>
            <div className="text-muted-foreground text-caption mt-0.5 mb-2">{copy.missedBody}</div>
            <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
              {outcome.missed.map((code) => {
                const info = chars[code];
                if (!info) return null;
                return (
                  <li
                    key={code}
                    className="bg-error-bg flex min-w-[110px] flex-1 items-center gap-3 rounded-lg px-3 py-2"
                  >
                    <span lang="ja" className="font-jp text-h2">
                      {info.ch}
                    </span>
                    <span className="text-muted-foreground text-body-sm">{info.romaji}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>

      <footer className="max-w-reading mx-auto flex w-full flex-col gap-1 px-4 pt-2 pb-4">
        {outcome.missed.length > 0 && (
          <Link href={ROUTES.review} className={buttonClass({ size: 'lg' })}>
            {copy.reviewNow(outcome.missed.length)}
          </Link>
        )}
        <button
          type="button"
          onClick={onAgain}
          className={
            outcome.missed.length > 0
              ? 'text-brand-foreground focus-visible:outline-focus text-label flex h-11 items-center justify-center focus-visible:outline-2'
              : buttonClass({ size: 'lg' })
          }
        >
          {copy.again}
        </button>
        <button
          type="button"
          onClick={onHub}
          className="text-muted-foreground focus-visible:outline-focus text-body-sm flex h-10 items-center justify-center focus-visible:outline-2"
        >
          {copy.toHub}
        </button>
      </footer>
    </div>
  );
}
