'use client';
import Link from 'next/link';
import { useReducer, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import type { CharIndex } from '@/lib/content/schema';
import { vi } from '@/lib/copy/vi';
import { recordReviewStep, saveItem, saveSession, syncInBackground } from '@/lib/repo';
import { ROUTES } from '@/lib/routes';
import { applyGrade, type Grade } from '@/lib/srs/grade';
import type { ItemState } from '@/lib/srs/types';
import { toLocalDate } from '@/lib/time/local-date';
import { currentCode, initialReview, remembered, reviewReducer } from '../review-machine';
import { RateButtons } from './rate-buttons';
import { ReviewCard } from './review-card';

/** What a finished run produced, for the "all done" screen. */
export interface ReviewSummary {
  total: number;
  /** Cards remembered without ever pressing "again". */
  remembered: number;
  points: number;
}

interface Props {
  uid: string;
  timeZone: string;
  /** Items to review, in order. */
  items: ItemState[];
  chars: CharIndex['chars'];
  /** Called once with every item's final schedule and the run's outcome when the last card is rated. */
  onFinish: (items: ItemState[], summary: ReviewSummary) => void;
}

export function ReviewSession({ uid, timeZone, items, chars, onFinish }: Props) {
  const [state, dispatch] = useReducer(reviewReducer, items, (i) =>
    initialReview(i.map((x) => x.code)),
  );
  const [byCode, setByCode] = useState(() => new Map(items.map((i) => [i.code, i])));
  const [startedAt] = useState(() => Date.now());
  const started = useRef(false); // set on the first rated card
  const intervals = useConfig(CONFIG.reviewLeitnerIntervalsDays);
  const pointsPerItem = useConfig(CONFIG.pointsPerReviewItem);

  const code = currentCode(state);
  const item = code ? byCode.get(code) : undefined;
  const info = code ? chars[code] : undefined;

  const rate = (grade: Grade) => {
    if (!item) return;
    const now = new Date();
    const next = applyGrade(item, grade, now, intervals);
    const updated = new Map(byCode).set(next.code, next);
    setByCode(updated);
    syncInBackground(saveItem(uid, next)); // not awaited: works offline
    dispatch({ type: 'rate', grade });

    // Count the day as soon as the first card is rated: leaving half-way must not lose the streak or the points.
    // A card earns points once, and only if it was never pressed "again".
    const earned = grade !== 'again' && !state.forgotten.includes(item.code);
    const first = !started.current;
    started.current = true;
    syncInBackground(
      recordReviewStep(uid, toLocalDate(now, timeZone), {
        first,
        minutes: first ? 1 : 0, // a run counts at least a minute; the rest is added at the end
        points: earned ? pointsPerItem : 0,
      }),
    );

    // Mirror the reducer to learn whether this was the last card, without effects.
    const after = reviewReducer(reviewReducer(state, { type: 'reveal' }), { type: 'rate', grade });
    if (after.finished) {
      const minutes = Math.max(1, Math.round((now.getTime() - startedAt) / 60_000));
      syncInBackground(
        saveSession(uid, {
          kind: 'review',
          total: after.total,
          correct: remembered(after),
          minutes,
        }),
      );
      if (minutes > 1) {
        syncInBackground(
          recordReviewStep(uid, toLocalDate(now, timeZone), {
            first: false,
            minutes: minutes - 1,
            points: 0,
          }),
        );
      }
      onFinish([...updated.values()], {
        total: after.total,
        remembered: remembered(after),
        points: remembered(after) * pointsPerItem,
      });
    }
  };

  if (!item || !info) return null;

  return (
    <div className="bg-canvas md:border-line fixed inset-0 z-20 flex flex-col md:static md:z-auto md:gap-[18px] md:rounded-3xl md:border md:bg-white md:p-6">
      <h1 className="sr-only md:hidden">{vi.review.sessionTitle}</h1>
      <header className="flex items-center gap-2 py-2 pr-4 pl-2 md:p-0">
        <Link
          href={ROUTES.home}
          aria-label={vi.review.exit}
          className="text-ink-muted focus-visible:outline-brand flex size-11 items-center justify-center focus-visible:outline-2 md:hidden"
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
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Link>
        <ProgressBar
          value={(state.done / state.total) * 100}
          label={vi.review.progressAria}
          className="bg-line md:bg-brand-soft flex-1"
        />
        <span className="text-ink-muted min-w-9 text-right text-[13px]">
          {state.done} / {state.total}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-4 px-4 pt-2 pb-4 md:gap-[18px] md:p-0">
        <ReviewCard
          info={info}
          revealed={state.revealed}
          className="border-line md:bg-canvas flex-1 rounded-3xl border bg-white px-4 py-6 md:flex-none md:rounded-[20px] md:border-0 md:px-5 md:py-7"
        />
        {state.revealed ? (
          <RateButtons item={item} intervalsDays={intervals} onRate={rate} />
        ) : (
          <Button size="lg" onClick={() => dispatch({ type: 'reveal' })}>
            {vi.review.reveal}
          </Button>
        )}
      </div>
    </div>
  );
}
