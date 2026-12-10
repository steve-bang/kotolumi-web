import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';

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

/** Everything due is done. `wait` is the human wait until the next item, if any. */
export function ReviewDone({
  wait,
  nextLessonHref,
}: {
  wait: string | null;
  nextLessonHref: string;
}) {
  return (
    <Frame>
      <Hero
        icon="M5 12l5 5 9-10"
        title={vi.review.doneTitle}
        body={wait ? vi.review.doneNext(wait) : vi.review.doneNoNext}
      />
      <div className="h-3" />
      <Link href={ROUTES.practice} className={buttonClass({ size: 'lg' })}>
        {vi.review.practiceMore}
      </Link>
      <Link href={nextLessonHref} className={buttonClass({ variant: 'secondary', size: 'lg' })}>
        {vi.review.learnNext}
      </Link>
    </Frame>
  );
}
