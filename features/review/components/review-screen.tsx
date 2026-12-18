'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { buttonClass } from '@/components/ui/button';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { useRoadmapView } from '@/lib/roadmap/use-roadmap-view';
import { buildQueue, nextDueAt, summarize, type ReviewOptions } from '@/lib/srs/summary';
import type { ItemState } from '@/lib/srs/types';
import { formatWait } from '@/lib/time/format';
import { useSessionStore } from '@/stores/session.store';
import { useReviewData, type ReviewData } from '../use-review-data';
import { ReviewQueue, ReviewStatCards } from './review-overview';
import { LevelUpDialog } from '@/components/ui/level-up-dialog';
import { useLevelUp } from '@/lib/journey/use-level-up';
import { ReviewSession, type ReviewSummary } from './review-session';
import { ReviewDone, ReviewEmpty } from './review-states';

export function ReviewScreen() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null; // <SessionGate> guarantees a ready session
  return <ReviewLoader uid={session.uid} timeZone={session.profile.timeZone} />;
}

function ReviewLoader({ uid, timeZone }: { uid: string; timeZone: string }) {
  const { state, retry } = useReviewData(uid);
  if (state.status === 'loading') {
    return (
      <main aria-busy="true" className="max-w-reading flex flex-col gap-3 p-4 sm:p-6 lg:p-8">
        <Skeleton className="h-7 w-1/3" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </main>
    );
  }
  if (state.status === 'error')
    return <LoadError title={vi.review.loadFail} error={state.error} onRetry={retry} />;
  return <ReviewContent uid={uid} timeZone={timeZone} data={state.data} />;
}

function ReviewContent(props: { uid: string; timeZone: string; data: ReviewData }) {
  const { levelUp, award, dismiss } = useLevelUp(props.uid);
  return (
    <>
      <ReviewBody {...props} onAward={award} />
      <LevelUpDialog
        level={levelUp?.level ?? null}
        points={levelUp?.points ?? 0}
        onClose={dismiss}
      />
    </>
  );
}

function ReviewBody({
  uid,
  timeZone,
  data,
  onAward,
}: {
  uid: string;
  timeZone: string;
  data: ReviewData;
  onAward: (points: number) => void;
}) {
  const hardLapses = useConfig(CONFIG.reviewHardLapses);
  const intervals = useConfig(CONFIG.reviewLeitnerIntervalsDays);
  const sessionSize = useConfig(CONFIG.reviewSessionSize);
  const secondsPerItem = useConfig(CONFIG.reviewSecondsPerItem);
  // Set when the session ends: the schedules it produced replace what was loaded.
  const [finished, setFinished] = useState<{
    items: ItemState[];
    at: Date;
    summary: ReviewSummary;
  }>();
  const roadmap = useRoadmapView(uid);

  const items = finished?.items ?? data.items;
  const now = finished?.at ?? data.loadedAt;
  const options: ReviewOptions = useMemo(
    () => ({ now, timeZone, hardLapses, boxCount: intervals.length }),
    [now, timeZone, hardLapses, intervals.length],
  );
  const queue = useMemo(() => buildQueue(items, options), [items, options]);

  const nextLesson = roadmap.state.status === 'ready' ? roadmap.state.data.next : null;
  const hasNextLesson = nextLesson !== null;
  const lessonHref = nextLesson ? ROUTES.lesson(nextLesson.entry.code) : ROUTES.roadmap;

  if (items.length === 0) return <ReviewEmpty firstLessonHref={lessonHref} />;
  if (queue.length === 0) {
    const next = nextDueAt(items, now);
    return (
      <ReviewDone
        justFinished={finished !== undefined}
        summary={finished?.summary}
        wait={next ? formatWait(now, next) : null}
        nextLessonHref={hasNextLesson ? lessonHref : null}
      />
    );
  }

  const stats = summarize(items, options);
  const minutes = Math.max(1, Math.round((queue.length * secondsPerItem) / 60));
  const sessionItems = queue.slice(0, sessionSize).map((e) => e.item);

  return (
    <>
      {/* Overview: tablets and up. On phones the session below fills the screen. */}
      <main className="flex w-full flex-col gap-6 sm:p-6 lg:p-8">
        <header className="hidden flex-wrap items-end justify-between gap-4 md:flex">
          <div>
            <h1 className="text-h1 m-0">{vi.review.title}</h1>
            <p className="text-muted-foreground text-body-sm mt-2 mb-0">
              {vi.review.dueSummary(queue.length, minutes)}
            </p>
          </div>
          <Link href="#review-card" className={buttonClass({ className: 'px-8' })}>
            {vi.review.start}
          </Link>
        </header>
        <div className="hidden md:block">
          <ReviewStatCards stats={stats} />
        </div>
        <div className="flex flex-wrap items-start gap-6">
          <div className="hidden min-w-0 flex-1 basis-[360px] md:flex">
            <ReviewQueue queue={queue} chars={data.chars} />
          </div>
          <div id="review-card" className="min-w-0 flex-[1.1_1_400px]">
            <ReviewSession
              key={sessionItems.map((i) => i.code).join()}
              uid={uid}
              timeZone={timeZone}
              items={sessionItems}
              chars={data.chars}
              onFinish={(next, summary) => {
                onAward(summary.points);
                setFinished({ items: next, at: new Date(), summary });
              }}
            />
          </div>
        </div>
      </main>
    </>
  );
}
