'use client';
import { SettingsLink } from '@/components/layout/settings-link';
import { CARD } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { ButtonLink, buttonClass } from '@/components/ui/button';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { summarize } from '@/lib/srs/summary';
import { ProgressBar } from '@/components/ui/progress-bar';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import type { LessonView } from '@/lib/roadmap/roadmap-view';
import { shiftDay, toLocalDate } from '@/lib/time/local-date';
import { daysAway, weekdayOf } from '@/lib/habit/habit';
import { hasSeen, seenKeys } from '@/lib/habit/seen-flag';
import { recapWeekStart } from '@/lib/recap/model';
import { backupReminderDays } from '@/lib/export/reminder';
import { useHabit } from '@/stores/habit';
import { useSessionStore } from '@/stores/session.store';
import { useStreak } from '@/features/lesson/use-streak';
import { useHomeData } from '../use-home-data';
import { StepBars } from './step-bars';

const copy = vi.home;

export function HomeScreen() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null; // <SessionGate> guarantees a ready session
  return (
    <HomeContent
      uid={session.uid}
      timeZone={session.profile.timeZone}
      goal={session.profile.dailyGoalMinutes}
      isGuest={session.account.isGuest}
      backupEvery={session.profile.backup?.remindEveryDays}
      lastBackupAt={session.profile.backup?.lastBackupAt?.toDate()}
    />
  );
}

interface HomeContentProps {
  uid: string;
  timeZone: string;
  goal: number;
  isGuest: boolean;
  /** The learner's own reminder interval in days (0 = off); unset falls back to config. */
  backupEvery?: number;
  lastBackupAt?: Date;
}

function HomeContent({
  uid,
  timeZone,
  goal,
  isGuest,
  backupEvery,
  lastBackupAt,
}: HomeContentProps) {
  const [today] = useState(() => toLocalDate(new Date(), timeZone));
  const { state, retry } = useHomeData(uid, today);
  const streak = useStreak(uid, today, false);
  const hardLapses = useConfig(CONFIG.reviewHardLapses);
  const boxCount = useConfig(CONFIG.reviewLeitnerIntervalsDays).length;
  const secondsPerItem = useConfig(CONFIG.reviewSecondsPerItem);
  const habit = useHabit();
  const minAway = useConfig(CONFIG.comebackMinDaysAway);
  const router = useRouter();
  const ready = state.status === 'ready' ? state.data : null;
  const away = ready ? daysAway(ready.activeDays.at(-1), today) : null;
  const comeback = away !== null && away >= minAway && !hasSeen(seenKeys.comeback(uid, today));

  // A learner back after a break lands on the welcome-back screen once a day, not on a wall of due items.
  useEffect(() => {
    if (comeback) router.replace(ROUTES.comeback); // the welcome screen marks itself as seen
  }, [comeback, router]);

  const remindDefault = useConfig(CONFIG.backupRemindDefaultDays);
  const backupOn = useConfig(CONFIG.featureBackup);
  const realLifeOn = useConfig(CONFIG.featureRealLife);
  const backupDue =
    isGuest && backupOn
      ? backupReminderDays({
          everyDays: backupEvery ?? remindDefault,
          lastBackupDay: lastBackupAt ? toLocalDate(lastBackupAt, timeZone) : null,
          sinceDay: ready?.activeDays[0] ?? null,
          today,
          hasProgress: (ready?.activeDays.length ?? 0) > 0,
        })
      : null;

  if (state.status === 'loading' || comeback) return <HomeSkeleton />;
  if (state.status === 'error')
    return <LoadError title={copy.loadFail} error={state.error} onRetry={retry} />;

  const { view, minutesToday } = state.data;
  const dueNow = summarize(state.data.items, {
    now: state.data.loadedAt,
    timeZone,
    hardLapses,
    boxCount,
  }).due;
  const review = copy.reviewCard(dueNow, Math.max(1, Math.round((dueNow * secondsPerItem) / 60)));
  const firstRun = !view.hasProgress;
  const recapStart = recapWeekStart(today);
  const recapEnd = shiftDay(recapStart, 6);
  const showRecap =
    !firstRun &&
    !hasSeen(seenKeys.recap(uid, recapStart)) &&
    state.data.activeDays.some((d) => d >= recapStart && d <= recapEnd);
  const showReminder =
    !firstRun &&
    habit.inAppReminder &&
    minutesToday === 0 &&
    habit.studyWeekdays.includes(weekdayOf(today));

  const goalCard = (
    <section aria-label={copy.goalTitle} className={cn(CARD, 'flex flex-col gap-3')}>
      <div className="flex items-baseline justify-between">
        <h2 className="text-h5 m-0">{copy.goalTitle}</h2>
        <span className="text-muted-foreground text-body-sm">
          <strong className="text-foreground">{minutesToday}</strong> / {goal} phút
        </span>
      </div>
      <ProgressBar value={(minutesToday / goal) * 100} label={copy.goalAria} />
    </section>
  );

  return (
    <main className="max-w-reading mx-auto flex w-full flex-col gap-4 p-4 sm:gap-5 sm:p-6 md:mx-0 lg:gap-6 lg:p-8">
      <header className="flex items-start justify-between gap-2 pt-1">
        <div>
          <p lang="ja" className="text-brand-foreground text-body-sm m-0 font-medium">
            {firstRun ? copy.firstRun : copy.welcomeBack}
          </p>
          <h1 className="text-h1 m-0 mt-0.5">
            {firstRun ? copy.firstRunTitle : copy.welcomeBackTitle}
          </h1>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {!firstRun && streak !== null && streak > 0 && (
            <span className="bg-achievement-bg text-achievement-text text-caption inline-flex h-8 items-center rounded-full px-3 font-semibold whitespace-nowrap">
              {copy.streak(streak)}
            </span>
          )}
          <SettingsLink />
        </div>
      </header>

      {showRecap && (
        <section
          aria-label={vi.recap.homeCard}
          className="bg-card-selected-bg flex items-center justify-between gap-3 rounded-xl px-4 py-3"
        >
          <span className="text-label">{vi.recap.homeCard}</span>
          <Link href={ROUTES.recap} className={buttonClass({ variant: 'outline' })}>
            {vi.recap.homeCardCta}
          </Link>
        </section>
      )}

      {backupDue !== null && (
        <section
          aria-label={vi.backup.reminderBanner(backupDue)}
          className="bg-achievement-bg text-achievement-text text-body-sm flex items-center justify-between gap-3 rounded-xl px-4 py-3"
        >
          <strong className="text-body-sm">{vi.backup.reminderBanner(backupDue)}</strong>
          <Link
            href={ROUTES.backup}
            className={buttonClass({
              variant: 'outline',
              className: 'border-achievement text-achievement-text flex-none',
            })}
          >
            {vi.backup.reminderCta}
          </Link>
        </section>
      )}

      {showReminder && (
        <section
          aria-label={vi.settings.reminderTitle}
          className="bg-achievement-bg text-achievement-text text-body-sm rounded-xl px-4 py-3"
        >
          <strong className="text-body-sm">{vi.settings.reminderTitle}</strong>
          <br />
          {view.next ? vi.settings.reminderBody(goal) : vi.settings.reminderBodyNoLesson(goal)}
        </section>
      )}

      {!firstRun && goalCard}
      {firstRun ? <NextCard next={view.next} first /> : <NextCard next={view.next} />}

      {firstRun && goalCard}

      {!firstRun && dueNow > 0 && (
        <section
          aria-label={copy.reviewAria}
          className="bg-subtle flex items-center justify-between gap-3 rounded-xl px-4 py-3"
        >
          <div>
            <div className="text-body font-semibold">{review.title}</div>
            <div className="text-muted-foreground text-caption mt-0.5">{review.sub}</div>
          </div>
          <Link href={ROUTES.review} className={buttonClass({ variant: 'outline' })}>
            {copy.reviewNow}
          </Link>
        </section>
      )}

      {firstRun && (
        <section
          aria-label={copy.reviewAria}
          className="bg-subtle text-foreground text-body-sm rounded-xl px-4 py-3"
        >
          <strong className="text-foreground text-body-sm">{copy.nothingToReviewTitle}</strong>
          <br />
          {copy.nothingToReviewBody}
        </section>
      )}
      {realLifeOn && (
        <section
          aria-label={vi.realLife.entryTitle}
          className="border-border bg-surface flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3"
        >
          <div className="min-w-0 flex-1 basis-40">
            <div className="text-body font-semibold">{vi.realLife.entryTitle}</div>
            <div className="text-muted-foreground text-caption mt-0.5">{vi.realLife.entryBody}</div>
          </div>
          <Link
            href={ROUTES.realLife}
            className={buttonClass({ variant: 'outline', className: 'flex-none' })}
          >
            {vi.realLife.entryCta}
          </Link>
        </section>
      )}
    </main>
  );
}

function NextCard({ next, first = false }: { next: LessonView | null; first?: boolean }) {
  if (!next) {
    return (
      <section className={cn(CARD, 'flex flex-col gap-3')}>
        <h2 className="text-h5 m-0">{copy.allDone}</h2>
        <p className="text-muted-foreground text-body-sm m-0">{copy.allDoneBody}</p>
        <Link href={ROUTES.practice} className={buttonClass({ className: 'mt-1' })}>
          {copy.practiceNow}
        </Link>
        <Link href={ROUTES.roadmap} className={buttonClass({ variant: 'secondary' })}>
          {copy.seeRoadmap}
        </Link>
      </section>
    );
  }
  const { entry, unit, phase } = next;
  return (
    <section
      aria-label={first ? copy.firstStep : copy.continue}
      className={`bg-surface flex flex-col gap-3 rounded-xl p-4 ${first ? 'border-border-brand border-2' : 'border-border border'}`}
    >
      <span className="text-brand-foreground text-overline">
        {first ? copy.firstStep : copy.continue}
      </span>
      <div>
        <p className="text-muted-foreground text-caption m-0">
          {`Phase ${vi.roadmap.phaseNumber(phase.number)}`}
          <Icon name="chevron" size={12} className="mx-1 inline" />
          {vi.roadmap.unitTitle(unit.number, unit.title)}
        </p>
        <h2 lang="ja" className="font-jp text-h3 m-0 mt-1 mb-0.5 font-bold">
          {entry.title}
        </h2>
        <p className="text-muted-foreground text-body-sm m-0">
          {[entry.summary, vi.lesson.minutes(entry.minutes)].filter(Boolean).join(' · ')}
        </p>
      </div>
      {!first && entry.steps && <StepBars labels={entry.steps} stepIndex={next.stepIndex} />}
      <ButtonLink href={ROUTES.lesson(entry.code)} className="mt-1">
        {first ? copy.startCta : copy.continueCta}
      </ButtonLink>
    </section>
  );
}

function HomeSkeleton() {
  return (
    <main
      aria-busy="true"
      className="max-w-reading flex w-full flex-col gap-4 p-4 sm:gap-5 sm:p-6 lg:gap-6 lg:p-8"
    >
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-7 w-3/5" />
      <Skeleton className="h-52 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </main>
  );
}
