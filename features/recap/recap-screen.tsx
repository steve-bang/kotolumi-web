'use client';
import { Icon } from '@/components/ui/icon';
import { PointsInfoButton } from '@/components/ui/points-info';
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
      <main aria-busy="true" className="max-w-reading mx-auto flex flex-col gap-4 p-4 sm:p-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-40 w-full rounded-xl" />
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
        <div key={b.day} className="flex flex-1 flex-col items-center gap-2">
          <div
            className={cn('w-full rounded-xs', b.studied ? 'bg-progress' : 'bg-progress-track')}
            style={{ height: b.studied ? Math.max(8, (b.minutes / peak) * MAX_BAR) : 6 }}
          />
          <span className="text-muted-foreground text-caption">{vi.settings.weekdayNames[k]}</span>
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
    <main className="max-w-reading mx-auto flex min-h-dvh w-full flex-col gap-4 px-4 pt-5 pb-5 sm:px-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="text-brand-foreground text-overline">
            {copy.kicker(dm(recap.weekStart), dm(recap.weekEnd))}
          </div>
          <h1 className="text-h1 m-0 mt-1">{copy.title(recap.activeDays)}</h1>
        </div>
        <Link
          href={ROUTES.home}
          aria-label={copy.close}
          className="text-muted-foreground hover:text-foreground focus-visible:outline-focus -mt-1 -mr-2 flex size-11 items-center justify-center focus-visible:outline-2"
        >
          <Icon name="close" />
        </Link>
      </header>

      <section
        aria-label={copy.daysAria}
        className="border-border bg-surface rounded-xl border p-5"
      >
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <div>
            <span className="text-h1">{recap.activeDays}</span>
            <span className="text-muted-foreground text-body-sm">{copy.daysOf}</span>
          </div>
          <span className="text-muted-foreground text-body-sm">{copy.minutes(recap.minutes)}</span>
        </div>
        <Bars bars={recap.bars} />
      </section>

      <div className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div
            key={s.l}
            className="border-border bg-surface rounded-lg border px-2 py-3 text-center"
          >
            <div className="text-h4">
              {s.l === copy.stats.points ? (
                <PointsInfoButton className="text-h4 justify-center px-2">{s.v}</PointsInfoButton>
              ) : (
                s.v
              )}
            </div>
            <div className="text-muted-foreground text-caption mt-0.5">{s.l}</div>
          </div>
        ))}
      </div>

      {(mastered || recap.lessons > 0 || attention) && (
        <section
          aria-label={copy.highlightsAria}
          className="bg-card-selected-bg text-body-sm flex flex-col gap-2 rounded-xl px-4 py-3"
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
        className="border-border bg-surface flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
      >
        <div>
          <div className="text-label">{copy.goalTitle}</div>
          <div className="text-muted-foreground text-body-sm mt-0.5">{nextGoal}</div>
        </div>
        <Link
          href={ROUTES.settings}
          className="text-brand-foreground focus-visible:outline-focus text-label flex h-11 items-center px-2 focus-visible:outline-2"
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
