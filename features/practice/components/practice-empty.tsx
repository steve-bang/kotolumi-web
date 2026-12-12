import { Icon } from '@/components/ui/icon';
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
    <main className="max-w-form mx-auto flex min-h-[calc(100dvh-72px)] w-full flex-col gap-3 px-4 pt-5 pb-4 md:min-h-dvh">
      <div className="flex-1" />
      <div className="animate-fade-slide-up flex flex-col items-center gap-3 text-center">
        <div className="bg-brand-subtle text-brand-foreground animate-fade-in flex size-20 items-center justify-center rounded-full">
          <Icon name="practice" size={32} />
        </div>
        <h1 className="text-h1 m-0">{copy.emptyTitle}</h1>
        <p className="text-muted-foreground text-body-sm m-0 max-w-[310px]">
          {copy.emptyBody(learned, min)}
        </p>
        <p className="text-muted-foreground text-caption m-0 max-w-[300px]">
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
