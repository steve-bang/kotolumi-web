import { Icon, type IconName } from '@/components/ui/icon';
import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { PointsInfoButton } from '@/components/ui/points-info';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import type { ReviewSummary } from './review-session';

function Hero({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <div className="animate-fade-slide-up flex flex-col items-center gap-3 text-center">
      <div className="bg-brand-subtle text-brand-foreground animate-fade-in flex size-20 items-center justify-center rounded-full">
        <Icon name={icon} size={32} />
      </div>
      <h1 className="text-h1 m-0">{title}</h1>
      <p className="text-muted-foreground text-body-sm m-0 max-w-[310px]">{body}</p>
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <main className="max-w-form mx-auto flex min-h-[calc(100dvh-72px)] w-full flex-col gap-3 px-4 pt-5 pb-4 md:min-h-dvh">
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
      <Hero icon="learn" title={vi.review.emptyTitle} body={vi.review.emptyBody} />
      <div className="h-3" />
      <Link href={firstLessonHref} className={buttonClass({ size: 'lg' })}>
        {vi.review.learnFirst}
      </Link>
    </Frame>
  );
}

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
      <Hero icon={justFinished ? 'check' : 'clock'} title={title} body={body} />
      {justFinished && summary && (
        <dl className="m-0 grid grid-cols-2 gap-2">
          {[
            [copy.summary.remembered, copy.summary.of(summary.remembered, summary.total)],
            ...(summary.points > 0 ? [[copy.summary.points, `+${summary.points}`]] : []),
          ].map(([label, value], _i, all) => (
            <div
              key={label}
              className={`border-border bg-surface rounded-lg border px-2 py-3 text-center ${all.length === 1 ? 'col-span-2' : ''}`}
            >
              <dd className="text-h5 m-0">
                {label === copy.summary.points ? (
                  <PointsInfoButton className="text-h5 justify-center px-2">
                    {value}
                  </PointsInfoButton>
                ) : (
                  value
                )}
              </dd>
              <dt className="text-muted-foreground text-caption mt-0.5">{label}</dt>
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
          className="text-muted-foreground focus-visible:outline-focus text-body-sm flex h-10 items-center justify-center focus-visible:outline-2"
        >
          {copy.toHome}
        </Link>
      )}
    </Frame>
  );
}
