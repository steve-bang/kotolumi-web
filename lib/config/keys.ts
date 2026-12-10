/** Remote Config keys. Never hard-code the values; read them via getConfig/useConfig. */
export const CONFIG = {
  practiceMinLearnedChars: 'practice.min_learned_chars',
  reviewFirstIntervalHours: 'review.first_interval_hours',
  reviewLeitnerIntervalsDays: 'review.leitner_intervals_days',
  reviewSessionSize: 'review.session_size',
  uiToastDurationMs: 'ui.toast_duration_ms',
  authResendCooldownSeconds: 'auth.resend_cooldown_seconds',
  accountDeletionGraceDays: 'account.deletion_grace_days',
  streakFreezePerWeek: 'streak.freeze_per_week',
  featurePlacementTest: 'feature.placement_test',
  featureRealLife: 'feature.real_life',
} as const;

export type ConfigKey = (typeof CONFIG)[keyof typeof CONFIG];
