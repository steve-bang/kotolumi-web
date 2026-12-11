'use client';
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
    <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col">
      <main className="flex flex-1 flex-col gap-4 px-5 pt-8 pb-2">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <div className="bg-brand flex size-[72px] items-center justify-center rounded-full">
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12l5 5 9-10" />
            </svg>
          </div>
          <h1 className="mt-2.5 mb-0 text-[26px] font-bold">{vi.lesson.doneTitle}</h1>
          <p lang="ja" className="font-jp text-ink-muted m-0 text-[15px]">
            {lesson.title}
          </p>
          {streak !== null && streak > 0 && (
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <span className="bg-brand-tint text-brand-deep rounded-full px-3.5 py-1.5 text-[13px] font-semibold">
                {vi.lesson.streakDays(streak)}
              </span>
            </div>
          )}
        </div>

        <dl className="m-0 grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div
              key={s.l}
              className="border-line bg-surface rounded-[14px] border px-2 py-3 text-center"
            >
              <dd className="m-0 text-xl font-semibold">{s.v}</dd>
              <dt className="text-ink-muted mt-0.5 text-xs">{s.l}</dt>
            </div>
          ))}
        </dl>

        <section
          aria-label={vi.lesson.justLearned}
          className="border-line bg-surface flex flex-col gap-2.5 rounded-2xl border px-4 py-3.5"
        >
          <div className="text-sm font-semibold">{vi.lesson.justLearned}</div>
          <div className="flex flex-wrap gap-2">
            {result.learnedChars.map((ch) => (
              <span
                key={ch}
                lang="ja"
                className={cn(
                  'bg-brand-soft font-jp text-brand-deep flex h-12 items-center justify-center rounded-xl',
                  word ? 'px-3.5 text-lg' : 'flex-1 text-2xl',
                )}
              >
                {ch}
              </span>
            ))}
          </div>
          {result.learnedChars.length > 0 && (
            <p className="text-ink-muted m-0 text-[13px] leading-relaxed">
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
            className="bg-brand-soft flex items-center gap-3 rounded-2xl px-4 py-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="text-brand-strong text-[11px] font-semibold tracking-[0.08em]">
                {vi.lesson.nextLesson}
              </div>
              <div lang="ja" className="font-jp mt-0.5 text-lg font-bold">
                {next.title}
              </div>
            </div>
            <span className="text-ink-muted text-xs">{vi.lesson.minutes(next.minutes)}</span>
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
              className="text-brand-deep flex h-[46px] items-center justify-center text-sm font-semibold"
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
              className="text-brand-deep flex h-[46px] items-center justify-center text-sm font-semibold"
            >
              {vi.lesson.toRoadmap}
            </Link>
          </>
        )}
      </footer>
    </div>
  );
}
