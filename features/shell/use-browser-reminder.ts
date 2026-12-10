'use client';
import { useEffect } from 'react';
import { vi } from '@/lib/copy/vi';
import { msUntilReminder } from '@/lib/habit/reminder-timer';
import { notificationSupport, showNotification } from '@/lib/habit/notifications';
import { getMinutesOn } from '@/lib/repo';
import { toLocalDate } from '@/lib/time/local-date';
import { useHabit } from '@/stores/habit';
import { useSessionStore } from '@/stores/session.store';

/**
 * While the app is open, shows a browser notification at the reminder time if the learner allowed
 * notifications and has not studied yet today. A closed tab cannot do this: that is what the
 * calendar file is for.
 */
export function useBrowserReminder() {
  const session = useSessionStore();
  const habit = useHabit();
  const uid = session.status === 'ready' ? session.uid : null;
  const timeZone = session.status === 'ready' ? session.profile.timeZone : null;
  const goal = session.status === 'ready' ? session.profile.dailyGoalMinutes : 0;
  const { reminderMinute, studyWeekdays } = habit;

  useEffect(() => {
    if (!uid || !timeZone || notificationSupport() !== 'granted') return;
    const wait = msUntilReminder(new Date(), timeZone, reminderMinute, studyWeekdays);
    if (wait === null) return;
    const timer = setTimeout(() => {
      const today = toLocalDate(new Date(), timeZone);
      getMinutesOn(uid, today)
        .catch(() => 0)
        .then((minutes) => {
          if (minutes === 0)
            showNotification(vi.settings.notifyTitle, vi.settings.notifyBody(goal));
        });
    }, wait);
    return () => clearTimeout(timer);
  }, [uid, timeZone, goal, reminderMinute, studyWeekdays]);
}
