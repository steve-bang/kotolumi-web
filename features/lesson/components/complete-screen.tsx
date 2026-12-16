'use client';
import { Icon } from '@/components/ui/icon';
import { PointsInfoButton } from '@/components/ui/points-info';
import { ButtonLink } from '@/components/ui/button';
import Link from 'next/link';
import { vi } from '@/lib/copy/vi';
import { getConfig } from '@/lib/config/config-store';
import { CONFIG } from '@/lib/config/keys';
import type { Lesson, RoadmapLesson } from '@/lib/content/schema';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils/cn';
import { useStreak } from '../use-streak';
import type { LessonResult } from '../lesson-machine';

interface Props {
  lesson: Lesson;
  result: LessonResult;
  minutes: number;
  uid: string;
  today: string;
  /** The lesson after this one, only when its content exists. */
  next: RoadmapLesson | null;
}

export function CompleteScreen({ lesson, result, minutes, uid, today, next }: Props) {
  const streak = useStreak(uid, today);
  const word = result.itemKind === 'word';
  const stats = [
    { v: `${result.correct}/${result.total}`, l: vi.lesson.statCorrect },
    { v: vi.lesson.minutes(minutes), l: vi.lesson.statTime },
    {
      v: String(result.learnedChars.length),
      l: word ? vi.lesson.statWords : vi.lesson.statChars,
    },
  ];

  return (
    <div className="max-w-reading mx-auto flex min-h-dvh w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 px-4 pt-8 pb-2 sm:px-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="bg-brand animate-fade-in flex size-[72px] items-center justify-center rounded-full">
            <Icon name="check" size={32} bold className="text-button-primary-text" />
          </div>
          <h1 className="text-h1 mt-3 mb-0">{vi.lesson.doneTitle}</h1>
          <p lang="ja" className="font-jp text-muted-foreground text-body m-0">
            {lesson.title}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {streak !== null && streak > 0 && (
              <span className="bg-achievement-bg text-achievement-text animate-streak-pulse text-label rounded-full px-4 py-1">
                {vi.lesson.streakDays(streak)}
              </span>
            )}
            <PointsInfoButton className="border-border bg-surface border px-4">
              {vi.pointsInfo.plus(getConfig(CONFIG.pointsPerLesson))}
            </PointsInfoButton>
          </div>
        </div>

        <dl className="m-0 grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div
              key={s.l}
              className="border-border bg-surface rounded-lg border px-2 py-3 text-center"
            >
              <dd className="text-h4 m-0">{s.v}</dd>
              <dt className="text-muted-foreground text-caption mt-0.5">{s.l}</dt>
            </div>
          ))}
        </dl>

        <section
          aria-label={vi.lesson.justLearned}
          className="border-border bg-surface flex flex-col gap-3 rounded-xl border px-4 py-3"
        >
          <div className="text-label">{vi.lesson.justLearned}</div>
          <div className="flex flex-wrap gap-2">
            {result.learnedChars.map((ch) => (
              <span
                key={ch}
                lang="ja"
                className={cn(
                  'bg-card-selected-bg font-jp text-brand-foreground flex h-12 items-center justify-center rounded-lg',
                  word ? 'text-body-lg px-4' : 'text-h3 flex-1',
                )}
              >
                {ch}
              </span>
            ))}
          </div>
          {result.learnedChars.length > 0 && (
            <p className="text-muted-foreground text-body-sm m-0">
              {vi.lesson.queuedForReview(
                result.learnedChars.length,
                vi.lesson.waitHours(getConfig(CONFIG.reviewFirstIntervalHours)),
                word ? 'từ' : 'chữ',
              )}
            </p>
          )}
        </section>

        {next && (
          <section
            aria-label={vi.lesson.nextLesson}
            className="bg-card-selected-bg flex items-center gap-3 rounded-xl px-4 py-3"
          >
            <div className="min-w-0 flex-1">
              <div className="text-brand-foreground text-overline">{vi.lesson.nextLesson}</div>
              <div lang="ja" className="font-jp text-h5 mt-0.5 font-bold">
                {next.title}
              </div>
            </div>
            <span className="text-muted-foreground text-caption">
              {vi.lesson.minutes(next.minutes)}
            </span>
          </section>
        )}
      </main>

      <footer className="flex flex-col gap-1 px-4 pt-2 pb-4">
        {next ? (
          <>
            <ButtonLink size="lg" href={ROUTES.lesson(next.code)}>
              {vi.lesson.learnNext}
            </ButtonLink>
            <Link
              href={ROUTES.roadmap}
              className="text-brand-foreground text-label flex h-11 items-center justify-center"
            >
              {vi.lesson.toRoadmap}
            </Link>
          </>
        ) : (
          <>
            <ButtonLink size="lg" href={ROUTES.practice}>
              {vi.lesson.practiceNow}
            </ButtonLink>
            <Link
              href={ROUTES.roadmap}
              className="text-brand-foreground text-label flex h-11 items-center justify-center"
            >
              {vi.lesson.toRoadmap}
            </Link>
          </>
        )}
      </footer>
    </div>
  );
}
