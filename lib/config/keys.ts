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
  pointsPerLevel: 'points.per_level',
  journeyHiraganaTotal: 'journey.hiragana_total',
  reviewFirstIntervalHours: 'review.first_interval_hours',
  reviewLeitnerIntervalsDays: 'review.leitner_intervals_days',
  reviewSessionSize: 'review.session_size',
  reviewSecondsPerItem: 'review.seconds_per_item',
  reviewHardLapses: 'review.hard_lapses_threshold',
  uiToastDurationMs: 'ui.toast_duration_ms',
  authResendCooldownSeconds: 'auth.resend_cooldown_seconds',
  accountDeletionGraceDays: 'account.deletion_grace_days',
  streakFreezePerWeek: 'streak.freeze_per_week',
  featurePlacementTest: 'feature.placement_test',
  featureRealLife: 'feature.real_life',
  onboardingGoalOptionsMinutes: 'onboarding.goal_options_minutes',
  onboardingGoalDefaultMinutes: 'onboarding.goal_default_minutes',
  onboardingEstimatedWeeks: 'onboarding.estimated_weeks_n5',
} as const;

export type ConfigKey = (typeof CONFIG)[keyof typeof CONFIG];
