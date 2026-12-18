/** Remote Config keys. Never hard-code the values; read them via getConfig/useConfig. */
export const CONFIG = {
  practiceMinLearnedChars: 'practice.min_learned_chars',
  practiceQuestionCounts: 'practice.question_counts',
  practiceDefaultCount: 'practice.default_question_count',
  practiceSecondsPerQuestion: 'practice.seconds_per_question',
  practiceOptionCount: 'practice.option_count',
  pointsPerLesson: 'points.per_lesson',
  pointsPerReviewItem: 'points.per_review_item',
  pointsPerPracticeAnswer: 'points.per_practice_correct',
  /** Points that level 1 costs to finish. */
  pointsLevelBase: 'points.level_base',
  /** Extra points each next level costs over the previous one. */
  pointsLevelStep: 'points.level_step',
  /** First level of each title, ascending. */
  levelTitleStarts: 'level.title_starts',
  journeyHiraganaTotal: 'journey.hiragana_total',
  habitDefaultWeekdays: 'habit.default_weekdays',
  habitDefaultReminderMinute: 'habit.default_reminder_minute',
  comebackMinDaysAway: 'comeback.min_days_away',
  reviewFirstIntervalHours: 'review.first_interval_hours',
  reviewLeitnerIntervalsDays: 'review.leitner_intervals_days',
  reviewSessionSize: 'review.session_size',
  reviewSecondsPerItem: 'review.seconds_per_item',
  reviewHardLapses: 'review.hard_lapses_threshold',
  uiToastDurationMs: 'ui.toast_duration_ms',
  authResendCooldownSeconds: 'auth.resend_cooldown_seconds',
  authPasswordMinLength: 'auth.password_min_length',
  authMaxLoginAttempts: 'auth.max_login_attempts',
  authLockoutMinutes: 'auth.lockout_minutes',
  authForgotLimitMinutes: 'auth.forgot_limit_minutes',
  authResetLinkMinutes: 'auth.reset_link_minutes',
  authRecentLoginMinutes: 'auth.recent_login_minutes',
  /** Days after a guest's first visit on which to invite them to sign in. */
  authGuestPromptDays: 'auth.guest_prompt_days',
  /** Pause before that invitation opens, so the screen underneath is seen first. */
  uiGuestPromptDelayMs: 'ui.guest_prompt_delay_ms',
  backupRemindOptionsDays: 'backup.remind_options_days',
  backupRemindDefaultDays: 'backup.remind_default_days',
  accountDeletionGraceDays: 'account.deletion_grace_days',
  streakFreezePerWeek: 'streak.freeze_per_week',
  featurePlacementTest: 'feature.placement_test',
  /** Email and password sign-in and sign-up. Off: Google is the only way to sign in. */
  featurePasswordAuth: 'feature.password_auth',
  /** Backup/restore to a file, the Home backup reminder and the links to them. Hidden for now. */
  featureBackup: 'feature.backup',
  featureRealLife: 'feature.real_life',
  /** Opens every real-life group, ignoring the phase rule (testing, early access). */
  realLifeUnlockAll: 'real_life.unlock_all',
  onboardingGoalOptionsMinutes: 'onboarding.goal_options_minutes',
  onboardingGoalDefaultMinutes: 'onboarding.goal_default_minutes',
  onboardingEstimatedWeeks: 'onboarding.estimated_weeks_n5',
} as const;

export type ConfigKey = (typeof CONFIG)[keyof typeof CONFIG];
