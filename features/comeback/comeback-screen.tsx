'use client';
import { CARD } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { Icon, type IconName } from '@/components/ui/icon';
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

function Badge({ name }: { name: IconName }) {
  return (
    <span className="bg-brand-subtle text-brand-foreground flex size-9 flex-none items-center justify-center rounded-full">
      <Icon name={name} />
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
      <main aria-busy="true" className="max-w-form mx-auto flex flex-col gap-4 p-4 sm:p-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-32 w-full rounded-xl" />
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
    <main className="max-w-form mx-auto flex min-h-dvh w-full flex-col gap-5 px-4 pt-3 pb-5 sm:px-6">
      <div className="flex justify-end">
        <Link
          href={ROUTES.home}
          aria-label={copy.close}
          className="text-muted-foreground hover:text-foreground focus-visible:outline-focus -mr-2 flex size-11 items-center justify-center focus-visible:outline-2"
        >
          <Icon name="close" />
        </Link>
      </div>

      <header className="flex flex-col gap-2 pt-4">
        <div lang="ja" className="font-jp text-brand-foreground text-body-lg">
          {copy.kicker}
        </div>
        <h1 className="text-h1 m-0">{copy.title}</h1>
        <p className="text-muted-foreground text-body m-0">
          {away && away > 0 ? copy.away(away) : copy.awayUnknown}
        </p>
      </header>

      <section aria-label={copy.keptAria} className="flex flex-col gap-3">
        <div className={cn(CARD, 'flex items-start gap-3')}>
          <Badge name="streak" />
          <div>
            <strong className="text-body">
              {streak > 0 ? copy.streakKept(streak) : copy.streakNew}
            </strong>
            <div className="text-muted-foreground text-body-sm mt-0.5">
              {streak > 0 ? copy.streakKeptBody : copy.streakNewBody}
            </div>
          </div>
        </div>
        {due > 0 && (
          <div className={cn(CARD, 'flex items-start gap-3')}>
            <Badge name="review" />
            <div>
              <strong className="text-body">{copy.refresh(due)}</strong>
              <div className="text-muted-foreground text-body-sm mt-0.5">{copy.refreshBody}</div>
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
