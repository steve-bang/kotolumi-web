import { z } from 'zod';

/** Stable content codes, e.g. `hira.ka`, `lesson.hira-k`. Used as Firestore doc IDs. */
export const codeSchema = z.string().regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/, 'invalid code');

const charSchema = z.object({
  code: codeSchema,
  ch: z.string().min(1).max(4),
  romaji: z.string().min(1).max(8),
  hint: z.string().max(240),
  /** A short word using the character, shown on review cards, e.g. `かさ (cái ô)`. */
  example: z.string().max(80).optional(),
  /** Optional recorded audio; when absent the player falls back to speech synthesis. */
  audio: z.string().optional(),
});

const learnStepSchema = z.object({
  kind: z.literal('learn'),
  label: z.string().min(1).max(20),
  title: z.string().min(1).max(80),
  chars: z.array(charSchema).min(1).max(12),
});

const questionSchema = z
  .object({
    code: codeSchema,
    prompt: z.string().min(1).max(120),
    options: z
      .array(z.object({ code: codeSchema, ch: z.string().min(1).max(4) }))
      .min(2)
      .max(6),
    answer: codeSchema,
    explain: z.string().min(1).max(240),
  })
  .superRefine((q, ctx) => {
    const codes = q.options.map((o) => o.code);
    if (new Set(codes).size !== codes.length) {
      ctx.addIssue({ code: 'custom', message: `duplicate option in ${q.code}`, path: ['options'] });
    }
    if (!codes.includes(q.answer)) {
      ctx.addIssue({
        code: 'custom',
        message: `answer not in options of ${q.code}`,
        path: ['answer'],
      });
    }
  });

const quizStepSchema = z.object({
  kind: z.literal('quiz'),
  label: z.string().min(1).max(20),
  questions: z.array(questionSchema).min(1).max(20),
});

export const lessonSchema = z
  .object({
    schemaVersion: z.literal(1),
    code: codeSchema,
    unit: z.string().min(1).max(80),
    title: z.string().min(1).max(40),
    steps: z
      .array(z.discriminatedUnion('kind', [learnStepSchema, quizStepSchema]))
      .min(1)
      .max(8),
  })
  .superRefine((lesson, ctx) => {
    for (const [i, step] of lesson.steps.entries()) {
      if (step.kind !== 'quiz') continue;
      const known = new Set(
        lesson.steps.flatMap((s) => (s.kind === 'learn' ? s.chars.map((c) => c.code) : [])),
      );
      for (const q of step.questions) {
        for (const o of q.options) {
          if (!known.has(o.code)) {
            ctx.addIssue({
              code: 'custom',
              message: `option ${o.code} in ${q.code} is not taught in this lesson`,
              path: ['steps', i],
            });
          }
        }
      }
    }
  });

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonStep = Lesson['steps'][number];
export type LearnStep = Extract<LessonStep, { kind: 'learn' }>;
export type QuizStep = Extract<LessonStep, { kind: 'quiz' }>;
export type Question = QuizStep['questions'][number];
export type KanaChar = LearnStep['chars'][number];

const roadmapLessonSchema = z.object({
  code: codeSchema,
  title: z.string().min(1).max(60),
  minutes: z.number().int().positive(),
  summary: z.string().max(120).optional(),
  /**
   * Step labels of the lesson. Present only when the lesson content exists (the build checks it
   * against content/lessons); absent means "coming soon".
   */
  steps: z.array(z.string().min(1)).min(1).optional(),
});

export const roadmapSchema = z.object({
  schemaVersion: z.literal(1),
  phases: z
    .array(
      z.object({
        code: codeSchema,
        number: z.number().int().positive(),
        title: z.string().min(1).max(60),
        description: z.string().max(160),
        /** Total lessons planned for the phase; null while it is still being written. */
        plannedLessons: z.number().int().positive().nullable(),
        units: z.array(
          z.object({
            code: codeSchema,
            number: z.number().int().positive(),
            title: z.string().min(1).max(60),
            lessons: z.array(roadmapLessonSchema).min(1),
          }),
        ),
      }),
    )
    .min(1),
});

export type Roadmap = z.infer<typeof roadmapSchema>;
export type RoadmapPhase = Roadmap['phases'][number];
export type RoadmapUnit = RoadmapPhase['units'][number];
export type RoadmapLesson = RoadmapUnit['lessons'][number];

/** Every character taught anywhere, keyed by code. Lets review/practice work without loading lessons. */
export const charIndexSchema = z.object({
  schemaVersion: z.literal(1),
  chars: z.record(
    codeSchema,
    z.object({
      ch: z.string(),
      romaji: z.string(),
      hint: z.string(),
      example: z.string().optional(),
      audio: z.string().optional(),
      /** Script / group label, e.g. "Hiragana". */
      group: z.string(),
      /** Lesson that teaches it. */
      lesson: codeSchema,
    }),
  ),
});
export type CharIndex = z.infer<typeof charIndexSchema>;
export type CharInfo = CharIndex['chars'][string];

export const manifestSchema = z.object({
  schemaVersion: z.literal(1),
  version: z.string().min(1),
  roadmap: z.string().startsWith('/content/'),
  chars: z.string().startsWith('/content/'),
  lessons: z.record(
    codeSchema,
    z.object({ title: z.string(), path: z.string().startsWith('/content/') }),
  ),
});
export type Manifest = z.infer<typeof manifestSchema>;
