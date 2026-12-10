import { z } from 'zod';

const ts = z.custom<{ toDate(): Date }>(
  (v) => typeof (v as { toDate?: unknown })?.toDate === 'function',
);

export const profileSchema = z.object({
  schemaVersion: z.number().int().default(1),
  displayName: z.string().max(60).default(''),
  timeZone: z.string().default('Asia/Ho_Chi_Minh'),
  scripts: z.array(z.enum(['hiragana', 'katakana'])).default(['hiragana']),
  dailyGoalMinutes: z.number().int().min(1).max(120).default(10),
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

export const daySchema = z.object({
  lessons: z.number().int().min(0).default(0),
  reviews: z.number().int().min(0).default(0),
  minutes: z.number().min(0).default(0),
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
