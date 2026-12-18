'use client';
import { PointsInfoButton } from '@/components/ui/points-info';
import { TitleBadge } from '@/components/ui/title-badge';
import { SettingsLink } from '@/components/layout/settings-link';
import { useMemo } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { pointsForLevel, titleIndexFor } from '@/lib/journey/levels';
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
      <main
        aria-busy="true"
        className="max-w-dashboard flex flex-col gap-4 p-4 sm:gap-5 sm:p-6 lg:gap-6 lg:p-8"
      >
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
      </main>
    );
  }
  if (state.status === 'error')
    return <LoadError title={copy.loadFail} error={state.error} onRetry={retry} />;
  return <JourneyContent timeZone={timeZone} data={state.data} />;
}

function JourneyContent({ timeZone, data }: { timeZone: string; data: JourneyData }) {
  const levelBase = useConfig(CONFIG.pointsLevelBase);
  const levelStep = useConfig(CONFIG.pointsLevelStep);
  const titleStarts = useConfig(CONFIG.levelTitleStarts);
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
        config: { levelBase, levelStep, hiraganaTotal, boxCount, freezePerWeek },
      }),
    [data, timeZone, levelBase, levelStep, hiraganaTotal, boxCount, freezePerWeek],
  );

  if (model.isEmpty) return <JourneyEmpty />;

  const titleIndex = titleIndexFor(model.level, titleStarts);
  const nextStart = titleStarts[titleIndex + 1];

  const hours = Math.floor(model.overview.minutes / 60);
  const overview = [
    { n: model.overview.lessons, l: copy.overview.lessons },
    { n: model.overview.hiragana, l: copy.overview.hiragana },
    { n: 0, l: copy.overview.vocab },
    { n: 0, l: copy.overview.grammar },
    { n: copy.hours(hours, model.overview.minutes % 60), l: copy.overview.time },
  ];

  return (
    <main className="max-w-dashboard flex w-full flex-col gap-4 p-4 sm:gap-5 sm:p-6 lg:gap-6 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-3 md:gap-4">
        <div className="flex w-full items-start justify-between gap-2 md:w-auto">
          <div>
            <h1 className="text-h1 m-0">{copy.title}</h1>
            <p className="text-muted-foreground text-body-sm mt-1 mb-0 md:mt-2">
              {copy.subtitle(model.studyDays)}
            </p>
          </div>
          <SettingsLink />
        </div>
        <div className="flex flex-wrap gap-2">
          <PointsInfoButton
            points={model.points}
            className="bg-achievement-bg text-achievement-text px-4"
          >
            {copy.levelChip(model.level, model.points)}
          </PointsInfoButton>
          <PointsInfoButton points={model.points} className="border-border bg-surface border px-4">
            {copy.toNext(model.toNextLevel, model.level + 1)}
          </PointsInfoButton>
          <TitleBadge index={titleIndex} className="h-9" />
        </div>
        {nextStart !== undefined && (
          <p className="text-muted-foreground text-body-sm m-0">
            {copy.rankHint(
              vi.ranks.names[titleIndex + 1]!,
              nextStart,
              pointsForLevel(nextStart, { base: levelBase, step: levelStep }) - model.points,
            )}
          </p>
        )}
      </header>

      <section
        aria-label={copy.overviewAria}
        className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(160px,1fr))] md:gap-4"
      >
        {overview.map((o) => (
          <div
            key={o.l}
            className="border-border bg-surface rounded-xl border px-4 py-3 md:px-4 md:py-4"
          >
            <div className="text-h3">{o.n}</div>
            <div className="text-muted-foreground text-body-sm mt-1">{o.l}</div>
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
