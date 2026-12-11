import { z } from 'zod';

const ts = z.custom<{ toDate(): Date }>(
  (v) => typeof (v as { toDate?: unknown })?.toDate === 'function',
);

export const LEVELS = ['new', 'kana', 'some'] as const;
export type Level = (typeof LEVELS)[number];

export const displaySchema = z.object({
  romaji: z.boolean().default(true),
  furigana: z.boolean().default(true),
  autoPronounce: z.boolean().default(false),
});
export type Display = z.infer<typeof displaySchema>;

/** Habit settings; every field is optional so unset ones fall back to Remote Config defaults. */
export const habitSchema = z.object({
  studyWeekdays: z.array(z.number().int().min(0).max(6)).max(7).optional(),
  reminderMinute: z.number().int().min(0).max(1439).optional(),
  inAppReminder: z.boolean().optional(),
  streakProtection: z.boolean().optional(),
});

/** Backup reminders: how often to nudge a guest, and when they last saved a file. */
export const backupPrefsSchema = z.object({
  /** 0 turns the reminder off; unset falls back to the Remote Config default. */
  remindEveryDays: z.number().int().min(0).max(365).optional(),
  lastBackupAt: ts.optional(),
});

export const profileSchema = z.object({
  schemaVersion: z.number().int().default(1),
  displayName: z.string().max(60).default(''),
  timeZone: z.string().default('Asia/Ho_Chi_Minh'),
  scripts: z.array(z.enum(['hiragana', 'katakana'])).default(['hiragana']),
  level: z.enum(LEVELS).default('new'),
  /** Daily study goal in minutes (onboarding offers 10 / 20 / 30). */
  dailyGoalMinutes: z.number().int().min(1).max(120).default(20),
  display: displaySchema.default({ romaji: true, furigana: true, autoPronounce: false }),
  habit: habitSchema.optional(),
  backup: backupPrefsSchema.optional(),
  /** Set when the learner finishes (or skips) onboarding. */
  onboardedAt: ts.optional(),
  createdAt: ts.optional(),
  updatedAt: ts.optional(),
});
export type Profile = z.infer<typeof profileSchema>;

export const itemSchema = z.object({
  algo: z.literal('leitner'),
  box: z.number().int().min(1),
  dueAt: ts,
  lastReviewAt: ts.nullable(),
  reps: z.number().int().min(0),
  lapses: z.number().int().min(0),
});

export const dayDataSchema = z.object({
  lessons: z.number().int().min(0).default(0),
  reviews: z.number().int().min(0).default(0),
  minutes: z.number().min(0).default(0),
  points: z.number().min(0).default(0),
});

export const progressSchema = z.object({
  /** Step to resume from; 0 once the lesson is completed so it can be replayed. */
  stepIndex: z.number().int().min(0).max(20).default(0),
  correct: z.number().int().min(0).optional(),
  total: z.number().int().min(0).optional(),
  completedAt: ts.optional(),
  updatedAt: ts.optional(),
});
export type Progress = z.infer<typeof progressSchema>;

/** A real-life situation the learner has finished (doc id = situation code, e.g. `sign.1`). */
export const realLifeSchema = z.object({
  status: z.literal('done'),
  lastSeenAt: ts,
  updatedAt: ts.optional(),
});

/** A finished review or practice run. Written once at the end; never read back by the app. */
export const sessionSchema = z.object({
  kind: z.enum(['review', 'practice']),
  total: z.number().int().min(0),
  /** Answers that were not "again" (review) or were correct (practice). */
  correct: z.number().int().min(0),
  minutes: z.number().int().min(0),
});
export type SessionResult = z.infer<typeof sessionSchema>;
