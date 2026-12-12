import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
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
      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col gap-[18px] px-5 pt-8 pb-2">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <div className="bg-card-selected-bg border-border-brand flex size-[120px] flex-col items-center justify-center rounded-full border-[6px]">
            <span className="text-4xl leading-none font-bold">
              {outcome.correct}/{outcome.total}
            </span>
            <span className="text-muted-foreground mt-0.5 text-xs">{copy.resultOf}</span>
          </div>
          <h1 className="m-0 mt-2.5 text-2xl font-bold">{copy.resultTitle(percent)}</h1>
          <p className="text-muted-foreground m-0 text-sm">{copy.resultBody(percent)}</p>
          {outcome.points > 0 && (
            <span className="bg-achievement-bg text-achievement-text mt-1.5 rounded-full px-3 py-[5px] text-[13px] font-semibold">
              {copy.points(outcome.points)}
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div
              key={s.l}
              className="border-border bg-surface rounded-[14px] border px-2 py-3 text-center"
            >
              <div className="text-lg font-semibold">{s.v}</div>
              <div className="text-muted-foreground mt-0.5 text-[11px]">{s.l}</div>
            </div>
          ))}
        </div>

        {outcome.missed.length > 0 && (
          <section
            aria-label={copy.missedAria}
            className="border-border bg-surface rounded-2xl border px-4 py-3.5"
          >
            <div className="text-sm font-semibold">{copy.missedTitle}</div>
            <div className="text-muted-foreground mt-0.5 mb-2 text-xs">{copy.missedBody}</div>
            <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
              {outcome.missed.map((code) => {
                const info = chars[code];
                if (!info) return null;
                return (
                  <li
                    key={code}
                    className="bg-error-bg flex min-w-[110px] flex-1 items-center gap-2.5 rounded-xl px-3 py-2"
                  >
                    <span lang="ja" className="font-jp text-[28px]">
                      {info.ch}
                    </span>
                    <span className="text-muted-foreground text-[13px]">{info.romaji}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>

      <footer className="mx-auto flex w-full max-w-[560px] flex-col gap-1 px-4 pt-2 pb-4">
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
              ? 'text-brand-foreground focus-visible:outline-focus flex h-[46px] items-center justify-center text-sm font-semibold focus-visible:outline-2'
              : buttonClass({ size: 'lg' })
          }
        >
          {copy.again}
        </button>
        <button
          type="button"
          onClick={onHub}
          className="text-muted-foreground focus-visible:outline-focus flex h-10 items-center justify-center text-[13px] focus-visible:outline-2"
        >
          {copy.toHub}
        </button>
      </footer>
    </div>
  );
}
