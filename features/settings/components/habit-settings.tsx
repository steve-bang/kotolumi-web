'use client';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { AccountBlock } from './account-block';
import { ThemePicker } from './theme-picker';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { Button } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import type { AccountInfo } from '@/lib/firebase/auth';
import { buildIcs } from '@/lib/habit/ics';
import {
  formatMinute,
  parseMinute,
  resolveHabit,
  toggleWeekday,
  type Habit,
} from '@/lib/habit/habit';
import {
  notificationSupport,
  requestNotificationPermission,
  type NotificationSupport,
} from '@/lib/habit/notifications';
import { showToast, useToastStore } from '@/stores/toast.store';
import { syncInBackground, updateProfile, type ProfilePatch } from '@/lib/repo';
import { ROUTES } from '@/lib/routes';
import { toLocalDate } from '@/lib/time/local-date';
import { cn } from '@/lib/utils/cn';
import { updateSessionProfile, useSessionStore } from '@/stores/session.store';

const copy = vi.settings;

const section = 'border-border rounded-xl border bg-surface';
const row =
  'flex items-center gap-3 border-border px-4 py-3 md:px-5 [&:not(:first-child)]:border-t';

function Row({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className={row}>
      <div className="min-w-0 flex-1">
        <div className="text-body font-medium">{title}</div>
        <div className="text-muted-foreground text-caption mt-0.5">{hint}</div>
      </div>
      {children}
    </div>
  );
}

const chip = (on: boolean) =>
  cn(
    'focus-visible:outline-focus rounded-md border-2 text-center focus-visible:outline-2',
    on ? 'border-border-brand bg-card-selected-bg font-semibold' : 'border-border bg-surface',
  );

export function HabitSettings() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null; // <SessionGate> guarantees a ready session
  return <HabitForm uid={session.uid} profile={session.profile} account={session.account} />;
}

function HabitForm({
  uid,
  profile,
  account,
}: {
  account: AccountInfo;
  uid: string;
  profile: Extract<ReturnType<typeof useSessionStore.getState>, { status: 'ready' }>['profile'];
}) {
  const { isGuest } = account;
  const router = useRouter();
  const backupOn = useConfig(CONFIG.featureBackup);
  const goals = useConfig(CONFIG.onboardingGoalOptionsMinutes);
  const freezePerWeek = useConfig(CONFIG.streakFreezePerWeek);
  const defaultWeekdays = useConfig(CONFIG.habitDefaultWeekdays);
  const defaultMinute = useConfig(CONFIG.habitDefaultReminderMinute);
  const habit = resolveHabit(profile.habit, {
    studyWeekdays: defaultWeekdays,
    reminderMinute: defaultMinute,
  });
  const [support, setSupport] = useState<NotificationSupport>(() => notificationSupport());
  const [icsHint, setIcsHint] = useState(false);

  const save = (patch: ProfilePatch, message: string = vi.toast.habitSaved) => {
    const { profile: next, write } = updateProfile(uid, profile, patch);
    updateSessionProfile(next);
    syncInBackground(write, () => {
      // A failed write must not leave "saved" on screen.
      useToastStore.getState().dismissMessage(message);
      showToast({
        tone: 'error',
        message: vi.toast.saveFailed,
        // Retries the same change; it does not merge edits made since.
        action: { label: vi.toast.retry, run: () => save(patch, message) },
      });
    });
    showToast({ tone: 'success', message });
  };
  const saveHabit = (change: Partial<Habit>) => save({ habit: { ...habit, ...change } });

  const download = () => {
    if (habit.studyWeekdays.length === 0) return setIcsHint(true);
    setIcsHint(false);
    const ics = buildIcs({
      title: copy.icsTitle,
      description: copy.icsBody,
      weekdays: habit.studyWeekdays,
      reminderMinute: habit.reminderMinute,
      timeZone: profile.timeZone,
      startDay: toLocalDate(new Date(), profile.timeZone),
      uid: `reminder-${uid}@kotolumi`,
      now: new Date(),
    });
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'boostjuku.ics' });
    a.click();
    URL.revokeObjectURL(url);
  };

  const allow = async () => setSupport(await requestNotificationPermission());

  return (
    <main className="max-w-reading flex w-full flex-col gap-4 p-4 pb-8 sm:gap-5 sm:p-6 lg:gap-6 lg:p-8">
      <header className="flex items-center gap-1 md:block">
        <Link
          href={ROUTES.home}
          aria-label={copy.back}
          onClick={(e) => {
            // Return to wherever the learner came from (Journey, Home...); fall back to Home when this is the first page.
            if (window.history.length > 1) {
              e.preventDefault();
              router.back();
            }
          }}
          className="text-muted-foreground hover:text-foreground focus-visible:outline-focus -ml-2 flex size-11 items-center justify-center focus-visible:outline-2 md:hidden"
        >
          <Icon name="back" />
        </Link>
        <h1 className="text-h1 m-0">{copy.title}</h1>
      </header>

      <AccountBlock account={account} displayName={profile.displayName} backupOn={backupOn} />

      {support === 'denied' && (
        <div role="alert" className="bg-warning-bg text-warning text-body-sm rounded-xl px-4 py-3">
          {copy.blocked}
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-h5 m-0">{copy.goal}</h2>
        <div className="grid grid-cols-3 gap-2">
          {goals.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={profile.dailyGoalMinutes === n}
              onClick={() => save({ dailyGoalMinutes: n }, vi.toast.goalSaved)}
              className={cn(
                chip(profile.dailyGoalMinutes === n),
                'flex h-16 flex-col justify-center',
              )}
            >
              <span className="text-body">{copy.goalMinutes(n)}</span>
              <span className="text-muted-foreground text-caption font-normal">
                {vi.onboarding.goal.options[n]?.name ?? ''}
              </span>
            </button>
          ))}
        </div>

        <h2 className="text-h5 m-0 mt-2">{copy.weekdays}</h2>
        <div className="grid grid-cols-7 gap-2">
          {copy.weekdayNames.map((name, d) => {
            const on = habit.studyWeekdays.includes(d);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                aria-label={copy.weekdayFull[d]}
                onClick={() => saveHabit({ studyWeekdays: toggleWeekday(habit.studyWeekdays, d) })}
                className={cn(chip(on), 'text-body-sm h-11')}
              >
                {name}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label={copy.remindAria} className={section}>
        <Row title={copy.time} hint={copy.timeHint}>
          <input
            type="time"
            aria-label={copy.timeAria}
            value={formatMinute(habit.reminderMinute)}
            onChange={(e) => {
              const minute = parseMinute(e.target.value);
              if (minute !== null) saveHabit({ reminderMinute: minute });
            }}
            className="border-input-border focus-visible:outline-focus bg-input-bg text-body h-11 rounded-md border px-3 font-semibold focus-visible:outline-2"
          />
        </Row>
        <Row title={copy.browser} hint={copy.browserHint}>
          {support === 'granted' ? (
            <span className="text-brand-foreground text-label">{copy.allowed}</span>
          ) : support === 'unsupported' ? (
            <span className="text-muted-foreground text-caption">{copy.unsupported}</span>
          ) : (
            <Button variant="outline" onClick={allow} disabled={support === 'denied'}>
              {copy.allow}
            </Button>
          )}
        </Row>
        <Row title={copy.calendar} hint={icsHint ? copy.needWeekday : copy.calendarHint}>
          <Button variant="outline" onClick={download}>
            {copy.download}
          </Button>
        </Row>
        <Row title={copy.inApp} hint={copy.inAppHint}>
          <Switch
            checked={habit.inAppReminder}
            onChange={(v) => saveHabit({ inAppReminder: v })}
            label={copy.inApp}
          />
        </Row>
      </section>

      <section className={section}>
        <Row title={copy.protect} hint={copy.protectHint(freezePerWeek)}>
          <Switch
            checked={habit.streakProtection}
            onChange={(v) => saveHabit({ streakProtection: v })}
            label={copy.protect}
          />
        </Row>
        <Row title={copy.email} hint={copy.emailHint}>
          <Switch checked={false} onChange={() => {}} label={copy.email} disabled />
        </Row>
      </section>
      <ThemePicker />
      {isGuest && (
        <Link
          href={ROUTES.deleteAccount}
          className="text-error focus-visible:outline-focus text-body flex min-h-11 items-center justify-center rounded-md font-semibold focus-visible:outline-2"
        >
          {vi.account.deleteGuest}
        </Link>
      )}
    </main>
  );
}
