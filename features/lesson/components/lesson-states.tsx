import Link from 'next/link';
import { Skeleton } from '@/components/feedback/skeleton';
import { Button, ButtonLink } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import type { AppError } from '@/lib/errors/app-error';
import { ROUTES } from '@/lib/routes';

function BackBar() {
  return (
    <header className="flex items-center gap-2 px-4 pt-3">
      <Link
        href={ROUTES.roadmap}
        aria-label={vi.common.back}
        className="text-ink focus-visible:outline-brand -ml-2 flex size-11 items-center justify-center rounded-xl focus-visible:outline-2"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Link>
    </header>
  );
}

export function LessonSkeleton() {
  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col"
      aria-busy="true"
      aria-label={vi.lesson.loading}
    >
      <BackBar />
      <main className="flex flex-col gap-3.5 p-4">
        <Skeleton className="h-2 w-full" />
        <Skeleton className="mt-1.5 h-6 w-3/5" />
        <div className="border-line bg-surface flex flex-col gap-2.5 rounded-[20px] border p-4">
          <Skeleton className="h-[120px] w-full" />
        </div>
      </main>
    </div>
  );
}

export function LessonLoadError({ error, onRetry }: { error: AppError; onRetry: () => void }) {
  const missing = error.code === 'NOT_FOUND';
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col">
      <BackBar />
      <main className="flex flex-1 flex-col gap-3.5 px-4 pt-3 pb-4">
        <div className="flex-1" />
        <div role="alert" className="flex flex-col items-center gap-3 text-center">
          <div className="bg-warn-bg text-warn-ink flex size-20 items-center justify-center rounded-full">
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
              <path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5v.1" />
            </svg>
          </div>
          <h1 className="m-0 text-[22px] font-semibold">
            {missing ? vi.lesson.notFoundTitle : vi.lesson.loadFailTitle}
          </h1>
          <p className="text-ink-muted m-0 max-w-[310px] text-sm leading-relaxed">
            {missing ? vi.lesson.notFoundBody : vi.lesson.loadFailBody}
          </p>
        </div>
        <div className="flex-1" />
        {!missing && (
          <Button size="lg" onClick={onRetry}>
            {vi.common.retry}
          </Button>
        )}
        <ButtonLink size="lg" variant="secondary" href={ROUTES.roadmap} className="text-[15px]">
          {missing ? vi.lesson.toRoadmap : vi.lesson.seeLearned}
        </ButtonLink>
      </main>
    </div>
  );
}
