'use client';
import { useMemo } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { buildJourney } from '@/lib/journey/model';
import { toLocalDate } from '@/lib/time/local-date';
import { useStreakFreeze } from '@/stores/habit';
import { useSessionStore } from '@/stores/session.store';
import { useJourneyData, type JourneyData } from '../use-journey-data';
import { AchievementGrid, KeepProgress, MasteryCard, StudyCalendar } from './journey-sections';
import { JourneyEmpty } from './journey-empty';

const copy = vi.journey;

export function JourneyScreen() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null; // <SessionGate> guarantees a ready session
  return <JourneyLoader uid={session.uid} timeZone={session.profile.timeZone} />;
}

function JourneyLoader({ uid, timeZone }: { uid: string; timeZone: string }) {
  const { state, retry } = useJourneyData(uid);
  if (state.status === 'loading') {
    return (
      <main aria-busy="true" className="flex max-w-[1100px] flex-col gap-4 p-4 md:p-8">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-[20px]" />
      </main>
    );
  }
  if (state.status === 'error')
    return <LoadError title={copy.loadFail} error={state.error} onRetry={retry} />;
  return <JourneyContent timeZone={timeZone} data={state.data} />;
}

function JourneyContent({ timeZone, data }: { timeZone: string; data: JourneyData }) {
  const pointsPerLevel = useConfig(CONFIG.pointsPerLevel);
  const hiraganaTotal = useConfig(CONFIG.journeyHiraganaTotal);
  const boxCount = useConfig(CONFIG.reviewLeitnerIntervalsDays).length;
  const freezePerWeek = useStreakFreeze();
  // "Keep your progress" only makes sense for a guest; an account already keeps it.
  const session = useSessionStore();
  const guest = session.status === 'ready' && session.account.isGuest;

  const model = useMemo(
    () =>
      buildJourney({
        days: data.days,
        items: data.items,
        lessonsDone: data.lessonsDone,
        phase1Lessons: data.phase1Lessons,
        today: toLocalDate(data.loadedAt, timeZone),
        now: data.loadedAt,
        config: { pointsPerLevel, hiraganaTotal, boxCount, freezePerWeek },
      }),
    [data, timeZone, pointsPerLevel, hiraganaTotal, boxCount, freezePerWeek],
  );

  if (model.isEmpty) return <JourneyEmpty />;

  const hours = Math.floor(model.overview.minutes / 60);
  const overview = [
    { n: model.overview.lessons, l: copy.overview.lessons },
    { n: model.overview.hiragana, l: copy.overview.hiragana },
    { n: 0, l: copy.overview.vocab },
    { n: 0, l: copy.overview.grammar },
    { n: copy.hours(hours, model.overview.minutes % 60), l: copy.overview.time },
  ];

  return (
    <main className="flex w-full max-w-[1100px] flex-col gap-4 p-4 md:gap-6 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-3 md:gap-4">
        <div>
          <h1 className="m-0 text-[22px] font-semibold md:text-[30px] md:leading-tight">
            {copy.title}
          </h1>
          <p className="text-muted-foreground mt-1 mb-0 text-[13px] md:mt-1.5 md:text-sm">
            {copy.subtitle(model.studyDays)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="bg-achievement-bg text-achievement-text inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium">
            {copy.levelChip(model.level, model.points)}
          </span>
          <span className="border-border bg-surface inline-flex h-9 items-center rounded-full border px-3.5 text-[13px] font-medium">
            {copy.toNext(model.toNextLevel, model.level + 1)}
          </span>
        </div>
      </header>

      <section
        aria-label={copy.overviewAria}
        className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(160px,1fr))] md:gap-4"
      >
        {overview.map((o) => (
          <div
            key={o.l}
            className="border-border bg-surface rounded-2xl border px-4 py-3.5 md:px-[18px] md:py-4"
          >
            <div className="text-[22px] leading-[1.1] font-semibold md:text-[26px]">{o.n}</div>
            <div className="text-muted-foreground mt-1 text-[13px]">{o.l}</div>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap items-start gap-4 md:gap-6">
        <div className="flex min-w-0 flex-[1.4_1_480px] flex-col gap-4 md:gap-6">
          <MasteryCard kana={model.kana} />
          <AchievementGrid items={model.achievements} />
        </div>
        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 md:gap-6">
          <StudyCalendar month={model.month} streak={model.streak} />
          {guest && <KeepProgress />}
        </aside>
      </div>
    </main>
  );
}
