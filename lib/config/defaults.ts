import { CONFIG, type ConfigKey } from './keys';

/** Fallback values used when Remote Config is unavailable. The only place defaults live. */
export const DEFAULTS = {
  [CONFIG.practiceMinLearnedChars]: 5,
  [CONFIG.practiceQuestionCounts]: [5, 10, 20],
  [CONFIG.practiceDefaultCount]: 10,
  [CONFIG.practiceSecondsPerQuestion]: 24,
  [CONFIG.practiceOptionCount]: 4,
  [CONFIG.pointsPerLesson]: 30,
  [CONFIG.pointsPerReviewItem]: 2,
  [CONFIG.pointsPerPracticeAnswer]: 3,
  [CONFIG.pointsLevelBase]: 100,
  [CONFIG.pointsLevelStep]: 20,
  [CONFIG.levelTitleStarts]: [1, 5, 10, 15, 20],
  [CONFIG.journeyHiraganaTotal]: 102,
  [CONFIG.habitDefaultWeekdays]: [0, 1, 2, 3, 4],
  [CONFIG.habitDefaultReminderMinute]: 1230,
  [CONFIG.comebackMinDaysAway]: 3,
  [CONFIG.reviewFirstIntervalHours]: 24,
  [CONFIG.reviewLeitnerIntervalsDays]: [1, 3, 7, 14, 30],
  [CONFIG.reviewSessionSize]: 20,
  [CONFIG.reviewSecondsPerItem]: 20,
  [CONFIG.reviewHardLapses]: 2,
  [CONFIG.uiToastDurationMs]: 4000,
  [CONFIG.authResendCooldownSeconds]: 60,
  [CONFIG.authPasswordMinLength]: 8,
  [CONFIG.authMaxLoginAttempts]: 3,
  [CONFIG.authLockoutMinutes]: 5,
  [CONFIG.authForgotLimitMinutes]: 10,
  [CONFIG.authResetLinkMinutes]: 60,
  [CONFIG.authRecentLoginMinutes]: 5,
  [CONFIG.authGuestPromptDays]: [3, 7, 15],
  [CONFIG.uiGuestPromptDelayMs]: 1500,
  [CONFIG.backupRemindOptionsDays]: [7, 14, 30],
  [CONFIG.backupRemindDefaultDays]: 14,
  [CONFIG.accountDeletionGraceDays]: 7,
  [CONFIG.streakFreezePerWeek]: 1,
  [CONFIG.featurePlacementTest]: false,
  [CONFIG.featurePasswordAuth]: false,
  [CONFIG.featureBackup]: false,
  // Off until a Japanese speaker has reviewed content/real-life (launch checklist).
  [CONFIG.featureRealLife]: false,
  [CONFIG.realLifeUnlockAll]: false,
  [CONFIG.onboardingGoalOptionsMinutes]: [10, 20, 30],
  [CONFIG.onboardingGoalDefaultMinutes]: 20,
  [CONFIG.onboardingEstimatedWeeks]: 26,
} as const satisfies Record<ConfigKey, number | boolean | readonly number[]>;

export type ConfigValue<K extends ConfigKey> = (typeof DEFAULTS)[K] extends readonly number[]
  ? number[]
  : (typeof DEFAULTS)[K] extends boolean
    ? boolean
    : number;
