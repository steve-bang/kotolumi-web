import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';

const copy = vi.practice;

/** Fewer learned characters than the configured minimum. */
export function PracticeEmpty({
  learned,
  min,
  lessonHref,
  hasNextLesson,
}: {
  learned: number;
  min: number;
  lessonHref: string;
  /** False when no lesson is left, so `lessonHref` points at the roadmap. */
  hasNextLesson: boolean;
}) {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-[480px] flex-col gap-3 px-4 pt-5 pb-4 md:min-h-dvh">
      <div className="flex-1" />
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
            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
          </svg>
        </div>
        <h1 className="m-0 text-[22px] font-semibold">{copy.emptyTitle}</h1>
        <p className="text-ink-muted m-0 max-w-[310px] text-sm leading-relaxed">
          {copy.emptyBody(learned, min)}
        </p>
        <p className="text-ink-muted m-0 max-w-[300px] text-xs leading-normal">
          {copy.emptyNote(min)}
        </p>
      </div>
      <div className="flex-1" />
      <Link href={lessonHref} className={buttonClass({ size: 'lg' })}>
        {hasNextLesson ? copy.continueLesson : copy.toRoadmap}
      </Link>
    </main>
  );
}
