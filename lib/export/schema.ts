import { z } from 'zod';
import { displaySchema, habitSchema, LEVELS } from '@/lib/repo/schemas';

/** Bump when the shape changes incompatibly; older files then need a converter. */
export const BACKUP_SCHEMA_VERSION = 1;
// Written inside backup files. Keeps the old product name so earlier backups still import.
export const BACKUP_APP_ID = 'kotolumi';

const iso = z.iso.datetime({ offset: true });

const profileData = z.object({
  displayName: z.string().max(60).default(''),
  timeZone: z.string().max(80),
  scripts: z.array(z.enum(['hiragana', 'katakana'])).max(2),
  level: z.enum(LEVELS),
  dailyGoalMinutes: z.number().int().min(1).max(120),
  display: displaySchema,
  habit: habitSchema.optional(),
  onboardedAt: iso.optional(),
});

const progressData = z.object({
  stepIndex: z.number().int().min(0).max(20),
  correct: z.number().int().min(0).optional(),
  total: z.number().int().min(0).optional(),
  completedAt: iso.optional(),
});

const itemData = z.object({
  box: z.number().int().min(1).max(20),
  dueAt: iso,
  lastReviewAt: iso.nullable(),
  reps: z.number().int().min(0),
  lapses: z.number().int().min(0),
});

const dayData = z.object({
  lessons: z.number().int().min(0).default(0),
  reviews: z.number().int().min(0).default(0),
  minutes: z.number().min(0).default(0),
  points: z.number().min(0).default(0),
});

const sessionData = z.object({
  kind: z.enum(['review', 'practice']),
  total: z.number().int().min(0).max(500),
  correct: z.number().int().min(0),
  minutes: z.number().int().min(0),
  finishedAt: iso,
});

const realLifeData = z.object({ lastSeenAt: iso });

const code = z.string().min(1).max(100);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Hard limits so a hand-made file cannot flood the learner's account. */
export const LIMITS = {
  progress: 1000,
  items: 5000,
  days: 4000,
  sessions: 5000,
  realLife: 200,
} as const;

export const backupDataSchema = z.object({
  profile: profileData,
  progress: z.record(code, progressData).refine((r) => Object.keys(r).length <= LIMITS.progress),
  items: z.record(code, itemData).refine((r) => Object.keys(r).length <= LIMITS.items),
  days: z.record(day, dayData).refine((r) => Object.keys(r).length <= LIMITS.days),
  sessions: z.array(sessionData).max(LIMITS.sessions),
  /** Finished real-life situations. Absent in files made before this existed. */
  realLife: z
    .record(code, realLifeData)
    .refine((r) => Object.keys(r).length <= LIMITS.realLife)
    .default({}),
});
export type BackupData = z.infer<typeof backupDataSchema>;
export type BackupProgress = z.infer<typeof progressData>;
export type BackupItem = z.infer<typeof itemData>;
export type BackupDay = z.infer<typeof dayData>;
export type BackupSession = z.infer<typeof sessionData>;
export type BackupRealLife = z.infer<typeof realLifeData>;

export const backupFileSchema = z.object({
  app: z.literal(BACKUP_APP_ID),
  schemaVersion: z.number().int().min(1),
  exportedAt: iso,
  checksum: z.string().regex(/^sha256:[0-9a-f]{64}$/),
  data: z.unknown(),
});
export type BackupFile = {
  app: typeof BACKUP_APP_ID;
  schemaVersion: number;
  exportedAt: string;
  checksum: string;
  data: BackupData;
};

/** Largest file the importer will even read. */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
