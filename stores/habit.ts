'use client';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { effectiveFreeze, resolveHabit, type Habit } from '@/lib/habit/habit';
import { useSessionStore } from './session.store';

/** The learner's habit settings, with Remote Config defaults for anything not chosen yet. */
export function useHabit(): Habit {
  const session = useSessionStore();
  const studyWeekdays = useConfig(CONFIG.habitDefaultWeekdays);
  const reminderMinute = useConfig(CONFIG.habitDefaultReminderMinute);
  return resolveHabit(session.status === 'ready' ? session.profile.habit : undefined, {
    studyWeekdays,
    reminderMinute,
  });
}

/** Missed days a streak may absorb per week: the configured allowance, 0 when protection is off. */
export function useStreakFreeze(): number {
  const habit = useHabit();
  return effectiveFreeze(habit, useConfig(CONFIG.streakFreezePerWeek));
}
