import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import type { ReviewSummary } from './review-session';

function Hero({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="bg-brand-tint text-brand-deep flex size-20 items-center justify-center rounded-full">
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={icon} />
        </svg>
      </div>
      <h1 className="m-0 text-[22px] font-semibold">{title}</h1>
      <p className="text-ink-muted m-0 max-w-[310px] text-sm leading-relaxed">{body}</p>
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-[480px] flex-col gap-3 px-4 pt-5 pb-4 md:min-h-dvh">
      <div className="flex-1" />
      {children}
      <div className="flex-1" />
    </main>
  );
}

/** Nothing has been learned yet. */
export function ReviewEmpty({ firstLessonHref }: { firstLessonHref: string }) {
  return (
    <Frame>
      <Hero
        icon="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"
        title={vi.review.emptyTitle}
        body={vi.review.emptyBody}
      />
      <div className="h-3" />
      <Link href={firstLessonHref} className={buttonClass({ size: 'lg' })}>
        {vi.review.learnFirst}
      </Link>
    </Frame>
  );
}

const CHECK = 'M5 12l5 5 9-10';
const CLOCK = 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z';

/**
 * Nothing left to review. `justFinished`: the learner just completed a session ("all done");
 * otherwise they simply opened Review with nothing due yet. `wait` is the human wait until the
 * next item, if any; `nextLessonHref` is null when there is no lesson to offer.
 */
export function ReviewDone({
  justFinished,
  summary,
  wait,
  nextLessonHref,
}: {
  justFinished: boolean;
  /** The run that just ended; shown only with `justFinished`. */
  summary?: ReviewSummary;
  wait: string | null;
  nextLessonHref: string | null;
}) {
  const copy = vi.review;
  const title = justFinished ? copy.doneTitle : copy.notDueTitle;
  const body = justFinished
    ? wait
      ? copy.doneNext(wait)
      : copy.doneNoNext
    : wait
      ? copy.notDueNext(wait)
      : copy.notDueNoNext;
  return (
    <Frame>
      <Hero icon={justFinished ? CHECK : CLOCK} title={title} body={body} />
      {justFinished && summary && (
        <dl className="m-0 grid grid-cols-2 gap-2">
          {[
            [copy.summary.remembered, copy.summary.of(summary.remembered, summary.total)],
            ...(summary.points > 0 ? [[copy.summary.points, `+${summary.points}`]] : []),
          ].map(([label, value], _i, all) => (
            <div
              key={label}
              className={`border-line rounded-[14px] border bg-white px-2 py-3 text-center ${all.length === 1 ? 'col-span-2' : ''}`}
            >
              <dd className="m-0 text-lg font-semibold">{value}</dd>
              <dt className="text-ink-muted mt-0.5 text-[11px]">{label}</dt>
            </div>
          ))}
        </dl>
      )}
      <div className="h-3" />
      <Link href={ROUTES.practice} className={buttonClass({ size: 'lg' })}>
        {copy.practiceMore}
      </Link>
      {nextLessonHref && (
        <Link href={nextLessonHref} className={buttonClass({ variant: 'secondary', size: 'lg' })}>
          {copy.learnNext}
        </Link>
      )}
      {justFinished && (
        <Link
          href={ROUTES.home}
          className="text-ink-muted focus-visible:outline-brand flex h-10 items-center justify-center text-[13px] focus-visible:outline-2"
        >
          {copy.toHome}
        </Link>
      )}
    </Frame>
  );
}
