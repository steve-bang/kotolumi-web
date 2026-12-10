'use client';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { buttonClass } from '@/components/ui/button';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import type { CharIndex } from '@/lib/content/schema';
import { vi } from '@/lib/copy/vi';
import { markSeen, seenKeys } from '@/lib/habit/seen-flag';
import { buildRecap, recapWeekStart, type RecapModel } from '@/lib/recap/model';
import { ROUTES } from '@/lib/routes';
import { toLocalDate } from '@/lib/time/local-date';
import { cn } from '@/lib/utils/cn';
import { useHabit } from '@/stores/habit';
import { useSessionStore } from '@/stores/session.store';
import { useRecapData, type RecapData } from './use-recap-data';

const copy = vi.recap;

/** 2026-11-30 → "30/11" */
const dm = (day: string) => `${Number(day.slice(8, 10))}/${Number(day.slice(5, 7))}`;

function charsText(codes: string[], chars: CharIndex['chars']): string {
  return codes
    .map((c) => chars[c]?.ch)
    .filter(Boolean)
    .join(copy.and);
}

export function RecapScreen() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null; // <SessionGate> guarantees a ready session
  return (
    <RecapLoader
      uid={session.uid}
      timeZone={session.profile.timeZone}
      goal={session.profile.dailyGoalMinutes}
    />
  );
}

function RecapLoader({ uid, timeZone, goal }: { uid: string; timeZone: string; goal: number }) {
  const weekStart = useMemo(() => recapWeekStart(toLocalDate(new Date(), timeZone)), [timeZone]);
  const { state, retry } = useRecapData(uid, weekStart, timeZone);

  // Opening the recap counts as seeing it, so Home stops offering it.
  useEffect(() => markSeen(seenKeys.recap(uid, weekStart)), [uid, weekStart]);

  if (state.status === 'loading')
    return (
      <main aria-busy="true" className="mx-auto flex max-w-[560px] flex-col gap-4 p-5">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-40 w-full rounded-[20px]" />
      </main>
    );
  if (state.status === 'error')
    return <LoadError title={copy.loadFail} error={state.error} onRetry={retry} />;
  return <RecapContent data={state.data} weekStart={weekStart} goal={goal} />;
}

function RecapContent({
  data,
  weekStart,
  goal,
}: {
  data: RecapData;
  weekStart: string;
  goal: number;
}) {
  const habit = useHabit();
  const boxCount = useConfig(CONFIG.reviewLeitnerIntervalsDays).length;
  const recap = useMemo(
    () =>
      buildRecap({
        days: data.days,
        sessions: data.sessions,
        items: data.items,
        weekStart,
        boxCount,
        attentionCount: 2,
      }),
    [data, weekStart, boxCount],
  );
  return (
    <RecapView
      recap={recap}
      chars={data.chars}
      nextGoal={copy.goalBody(habit.studyWeekdays.length, goal)}
    />
  );
}

const MAX_BAR = 76; // px

function Bars({ bars }: { bars: RecapModel['bars'] }) {
  const peak = Math.max(1, ...bars.map((b) => b.minutes));
  return (
    <div className="flex items-end gap-2" aria-hidden="true">
      {bars.map((b, k) => (
        <div key={b.day} className="flex flex-1 flex-col items-center gap-1.5">
          <div
            className={cn('w-full rounded-md', b.studied ? 'bg-brand-mid' : 'bg-line')}
            style={{ height: b.studied ? Math.max(8, (b.minutes / peak) * MAX_BAR) : 6 }}
          />
          <span className="text-ink-muted text-[11px]">{vi.settings.weekdayNames[k]}</span>
        </div>
      ))}
    </div>
  );
}

/** The recap itself: a pure view of one finished week. */
export function RecapView({
  recap,
  chars,
  nextGoal,
}: {
  recap: RecapModel;
  chars: CharIndex['chars'];
  nextGoal: string;
}) {
  const mastered = charsText(recap.masteredCodes.slice(0, 5), chars);
  const attention = charsText(recap.attentionCodes, chars);
  const stats = [
    { v: String(recap.lessons), l: copy.stats.lessons },
    {
      v: recap.accuracyPercent === null ? copy.noAccuracy : `${recap.accuracyPercent}%`,
      l: copy.stats.accuracy,
    },
    { v: `+${recap.points}`, l: copy.stats.points },
  ];

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col gap-4 px-5 pt-5 pb-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="text-brand-deep text-[11px] font-semibold tracking-[0.08em]">
            {copy.kicker(dm(recap.weekStart), dm(recap.weekEnd))}
          </div>
          <h1 className="m-0 mt-1 text-2xl font-bold">{copy.title(recap.activeDays)}</h1>
        </div>
        <Link
          href={ROUTES.home}
          aria-label={copy.close}
          className="text-ink-muted focus-visible:outline-brand -mt-1 -mr-2 flex size-11 items-center justify-center focus-visible:outline-2"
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
      </header>

      <section
        aria-label={copy.daysAria}
        className="border-line rounded-[20px] border bg-white p-5"
      >
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <div>
            <span className="text-[32px] leading-none font-bold">{recap.activeDays}</span>
            <span className="text-ink-muted text-sm">{copy.daysOf}</span>
          </div>
          <span className="text-ink-muted text-[13px]">{copy.minutes(recap.minutes)}</span>
        </div>
        <Bars bars={recap.bars} />
      </section>

      <div className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div
            key={s.l}
            className="border-line rounded-[14px] border bg-white px-2 py-3 text-center"
          >
            <div className="text-xl font-semibold">{s.v}</div>
            <div className="text-ink-muted mt-0.5 text-[11px]">{s.l}</div>
          </div>
        ))}
      </div>

      {(mastered || recap.lessons > 0 || attention) && (
        <section
          aria-label={copy.highlightsAria}
          className="bg-brand-soft flex flex-col gap-2 rounded-2xl px-4 py-3.5 text-sm leading-normal"
        >
          {(mastered || recap.lessons > 0) && (
            <div>
              <strong>{copy.highlight}</strong>{' '}
              {mastered ? (
                <>
                  {copy.highlightMastered} <span lang="ja">{mastered}</span>.
                </>
              ) : (
                copy.highlightLessons(recap.lessons)
              )}
            </div>
          )}
          {attention && (
            <div>
              <strong>{copy.attention}</strong> <span lang="ja">{attention}</span>{' '}
              {copy.attentionAfter}
            </div>
          )}
        </section>
      )}

      <section
        aria-label={copy.goalAria}
        className="border-line flex items-center justify-between gap-3 rounded-2xl border bg-white px-4 py-3.5"
      >
        <div>
          <div className="text-sm font-semibold">{copy.goalTitle}</div>
          <div className="text-ink-muted mt-0.5 text-[13px]">{nextGoal}</div>
        </div>
        <Link
          href={ROUTES.settings}
          className="text-brand-deep focus-visible:outline-brand flex h-11 items-center px-2 text-sm font-semibold focus-visible:outline-2"
        >
          {copy.change}
        </Link>
      </section>

      <div className="flex-1" />
      <Link href={attention ? ROUTES.review : ROUTES.home} className={buttonClass({ size: 'lg' })}>
        {attention ? (
          <>
            {copy.reviewCta} <span lang="ja">{attention}</span>
          </>
        ) : (
          copy.homeCta
        )}
      </Link>
    </main>
  );
}
