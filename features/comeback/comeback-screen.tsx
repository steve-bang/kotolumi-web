'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { buttonClass } from '@/components/ui/button';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { daysAway } from '@/lib/habit/habit';
import { markSeen, seenKeys } from '@/lib/habit/seen-flag';
import { ROUTES } from '@/lib/routes';
import { useRoadmapView } from '@/lib/roadmap/use-roadmap-view';
import { summarize } from '@/lib/srs/summary';
import { computeStreak } from '@/lib/streak/compute';
import { toLocalDate } from '@/lib/time/local-date';
import { useStreakFreeze } from '@/stores/habit';
import { useSessionStore } from '@/stores/session.store';
import { useComebackData, type ComebackData } from './use-comeback-data';

const copy = vi.comeback;

export function ComebackScreen() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null; // <SessionGate> guarantees a ready session
  return <ComebackLoader uid={session.uid} timeZone={session.profile.timeZone} />;
}

function Check({ path }: { path: string }) {
  return (
    <span className="bg-brand-tint text-brand-deep flex size-9 flex-none items-center justify-center rounded-full">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={path} />
      </svg>
    </span>
  );
}

function ComebackLoader({ uid, timeZone }: { uid: string; timeZone: string }) {
  const [today] = useState(() => toLocalDate(new Date(), timeZone));
  const { state, retry } = useComebackData(uid, today);

  // Seeing this screen once a day is enough: Home will not send the learner back here.
  useEffect(() => markSeen(seenKeys.comeback(uid, today)), [uid, today]);

  if (state.status === 'loading')
    return (
      <main aria-busy="true" className="mx-auto flex max-w-[480px] flex-col gap-4 p-5">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </main>
    );
  if (state.status === 'error')
    return <LoadError title={copy.loadFail} error={state.error} onRetry={retry} />;
  return <ComebackContent uid={uid} today={today} timeZone={timeZone} data={state.data} />;
}

function ComebackContent({
  uid,
  today,
  timeZone,
  data,
}: {
  uid: string;
  today: string;
  timeZone: string;
  data: ComebackData;
}) {
  const freeze = useStreakFreeze();
  const hardLapses = useConfig(CONFIG.reviewHardLapses);
  const boxCount = useConfig(CONFIG.reviewLeitnerIntervalsDays).length;
  const roadmap = useRoadmapView(uid);

  const away = daysAway(data.activeDays.at(-1), today);
  const streak = useMemo(
    () => computeStreak(data.activeDays, today, freeze).current,
    [data.activeDays, today, freeze],
  );
  const due = summarize(data.items, {
    now: data.loadedAt,
    timeZone,
    hardLapses,
    boxCount,
  }).due;
  const next = roadmap.state.status === 'ready' ? roadmap.state.data.next : null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-5 px-5 pt-3 pb-5">
      <div className="flex justify-end">
        <Link
          href={ROUTES.home}
          aria-label={copy.close}
          className="text-ink-muted focus-visible:outline-brand -mr-2 flex size-11 items-center justify-center focus-visible:outline-2"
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
      </div>

      <header className="flex flex-col gap-2 pt-4">
        <div lang="ja" className="font-jp text-brand-deep text-lg">
          {copy.kicker}
        </div>
        <h1 className="m-0 text-[28px] leading-tight font-bold">{copy.title}</h1>
        <p className="text-ink-muted m-0 text-[15px] leading-relaxed">
          {away && away > 0 ? copy.away(away) : copy.awayUnknown}
        </p>
      </header>

      <section aria-label={copy.keptAria} className="flex flex-col gap-3">
        <div className="border-line flex items-start gap-3 rounded-2xl border bg-white p-4">
          <Check path="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-10z" />
          <div>
            <strong className="text-[15px]">
              {streak > 0 ? copy.streakKept(streak) : copy.streakNew}
            </strong>
            <div className="text-ink-muted mt-0.5 text-[13px] leading-normal">
              {streak > 0 ? copy.streakKeptBody : copy.streakNewBody}
            </div>
          </div>
        </div>
        {due > 0 && (
          <div className="border-line flex items-start gap-3 rounded-2xl border bg-white p-4">
            <Check path="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5" />
            <div>
              <strong className="text-[15px]">{copy.refresh(due)}</strong>
              <div className="text-ink-muted mt-0.5 text-[13px] leading-normal">
                {copy.refreshBody}
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="flex-1" />
      <div className="flex flex-col gap-2">
        {due > 0 && (
          <Link href={ROUTES.review} className={buttonClass({ size: 'lg' })}>
            {copy.warmup}
          </Link>
        )}
        <Link
          href={next ? ROUTES.lesson(next.entry.code) : ROUTES.roadmap}
          className={buttonClass({ variant: due > 0 ? 'secondary' : 'primary', size: 'lg' })}
        >
          {next
            ? copy.continue(vi.roadmap.unitTitle(next.unit.number, next.unit.title))
            : copy.continueGeneric}
        </Link>
      </div>
    </main>
  );
}
