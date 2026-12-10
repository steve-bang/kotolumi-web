import { create } from 'zustand';
import { getConfig } from '@/lib/config/config-store';
import { CONFIG } from '@/lib/config/keys';
import type { Display, Level } from '@/lib/repo';

export interface OnboardingDraft {
  level: Level;
  dailyGoalMinutes: number;
  display: Display;
}

interface OnboardingState extends OnboardingDraft {
  setLevel: (level: Level) => void;
  setGoal: (minutes: number) => void;
  setDisplay: (patch: Partial<Display>) => void;
  /** Restores the defaults (the goal default comes from Remote Config). */
  reset: () => void;
}

export function defaultDraft(): OnboardingDraft {
  return {
    level: 'new',
    dailyGoalMinutes: getConfig(CONFIG.onboardingGoalDefaultMinutes),
    display: { romaji: true, furigana: true, autoPronounce: false },
  };
}

/**
 * Answers collected across the onboarding steps. Held in memory only: nothing is saved until the
 * learner confirms on the last screen (or skips, which keeps the defaults).
 */
export const useOnboardingStore = create<OnboardingState>((set) => ({
  ...defaultDraft(),
  setLevel: (level) => set({ level }),
  setGoal: (dailyGoalMinutes) => set({ dailyGoalMinutes }),
  setDisplay: (patch) => set((s) => ({ display: { ...s.display, ...patch } })),
  reset: () => set(defaultDraft()),
}));
