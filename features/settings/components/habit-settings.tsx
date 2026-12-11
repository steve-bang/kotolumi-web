'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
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

const section = 'border-line rounded-[20px] border bg-white';
const row =
  'flex items-center gap-3 border-line px-4 py-3.5 md:px-5 [&:not(:first-child)]:border-t';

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
        <div className="text-[15px] font-medium">{title}</div>
        <div className="text-ink-muted mt-0.5 text-xs leading-normal">{hint}</div>
      </div>
      {children}
    </div>
  );
}

const chip = (on: boolean) =>
  cn(
    'focus-visible:outline-brand rounded-xl border-2 text-center focus-visible:outline-2',
    on ? 'border-brand bg-brand-soft font-semibold' : 'border-line bg-white',
  );

export function HabitSettings() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null; // <SessionGate> guarantees a ready session
  return (
    <HabitForm uid={session.uid} profile={session.profile} isGuest={session.account.isGuest} />
  );
}

function HabitForm({
  uid,
  profile,
  isGuest,
}: {
  isGuest: boolean;
  uid: string;
  profile: Extract<ReturnType<typeof useSessionStore.getState>, { status: 'ready' }>['profile'];
}) {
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
    const a = Object.assign(document.createElement('a'), { href: url, download: 'kotolumi.ics' });
    a.click();
    URL.revokeObjectURL(url);
  };

  const allow = async () => setSupport(await requestNotificationPermission());

  return (
    <main className="flex w-full max-w-[640px] flex-col gap-5 p-4 pb-8 md:gap-6 md:p-8">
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
          className="text-ink-muted focus-visible:outline-brand -ml-2 flex size-11 items-center justify-center focus-visible:outline-2 md:hidden"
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
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <h1 className="m-0 text-xl font-semibold md:text-[30px] md:leading-tight">{copy.title}</h1>
      </header>

      {support === 'denied' && (
        <div
          role="alert"
          className="bg-warn-bg text-warn-ink rounded-2xl px-4 py-3 text-[13px] leading-normal"
        >
          {copy.blocked}
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-base font-semibold">{copy.goal}</h2>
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
              <span className="text-[15px]">{copy.goalMinutes(n)}</span>
              <span className="text-ink-muted text-[11px] font-normal">
                {vi.onboarding.goal.options[n]?.name ?? ''}
              </span>
            </button>
          ))}
        </div>

        <h2 className="m-0 mt-2 text-base font-semibold">{copy.weekdays}</h2>
        <div className="grid grid-cols-7 gap-1.5">
          {copy.weekdayNames.map((name, d) => {
            const on = habit.studyWeekdays.includes(d);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                aria-label={copy.weekdayFull[d]}
                onClick={() => saveHabit({ studyWeekdays: toggleWeekday(habit.studyWeekdays, d) })}
                className={cn(chip(on), 'h-11 text-sm')}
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
            className="border-line focus-visible:outline-brand h-11 rounded-[10px] border bg-white px-3 text-[15px] font-semibold focus-visible:outline-2"
          />
        </Row>
        <Row title={copy.browser} hint={copy.browserHint}>
          {support === 'granted' ? (
            <span className="text-brand-deep text-sm font-semibold">{copy.allowed}</span>
          ) : support === 'unsupported' ? (
            <span className="text-ink-muted text-xs">{copy.unsupported}</span>
          ) : (
            <button
              type="button"
              onClick={allow}
              disabled={support === 'denied'}
              className="border-brand text-brand-deep focus-visible:outline-brand disabled:border-line disabled:text-ink-faint h-11 rounded-[10px] border-[1.5px] px-4 text-sm font-semibold focus-visible:outline-2"
            >
              {copy.allow}
            </button>
          )}
        </Row>
        <Row title={copy.calendar} hint={icsHint ? copy.needWeekday : copy.calendarHint}>
          <button
            type="button"
            onClick={download}
            className="border-brand text-brand-deep focus-visible:outline-brand h-11 rounded-[10px] border-[1.5px] px-4 text-sm font-semibold focus-visible:outline-2"
          >
            {copy.download}
          </button>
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
      <Link
        href={isGuest ? (backupOn ? ROUTES.backup : ROUTES.register) : ROUTES.account}
        className="border-line focus-visible:outline-brand flex min-h-14 items-center justify-between rounded-2xl border bg-white px-4 text-[15px] font-medium focus-visible:outline-2"
      >
        {isGuest
          ? backupOn
            ? vi.account.settingsLinkGuest
            : vi.account.settingsLinkGuestNoBackup
          : vi.account.settingsLink}
        <span aria-hidden="true">›</span>
      </Link>
    </main>
  );
}
