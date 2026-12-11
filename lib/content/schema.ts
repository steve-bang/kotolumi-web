import { z } from 'zod';

/** Stable content codes, e.g. `hira.ka`, `lesson.hira-k`. Used as Firestore doc IDs. */
export const codeSchema = z.string().regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/, 'invalid code');

const charSchema = z.object({
  code: codeSchema,
  /** A character (`か`, `きゃ`) or, in a vocabulary lesson, a whole word (`ありがとう`). */
  ch: z.string().min(1).max(16),
  romaji: z.string().min(1).max(40),
  /** How to read a character; for a word, its Vietnamese meaning (also what quiz options show). */
  hint: z.string().max(240),
  /**
   * A short word using the character, shown on review cards, e.g. `かさ (cái ô)`. For a word, an
   * example sentence with its translation, e.g. `わたしは がくせいです。 (Tôi là học sinh.)`.
   */
  example: z.string().max(160).optional(),
  /** Optional recorded audio; when absent the player falls back to speech synthesis. */
  audio: z.string().optional(),
});

const learnStepSchema = z.object({
  kind: z.literal('learn'),
  label: z.string().min(1).max(20),
  title: z.string().min(1).max(80),
  chars: z.array(charSchema).min(1).max(12),
  /** A short rule or reminder shown above the items, e.g. how a long vowel is written. */
  note: z.string().max(500).optional(),
});

const questionSchema = z
  .object({
    code: codeSchema,
    prompt: z.string().min(1).max(120),
    /**
     * What each option shows of the item it points to: its characters (default), its romaji, or
     * its `hint` (the meaning of a word). The build checks the text against the lesson data.
     */
    optionShows: z.enum(['ch', 'romaji', 'hint']).default('ch'),
    options: z
      .array(
        z.object({
          code: codeSchema,
          ch: z.string().min(1).max(60),
          /**
           * A wrong reading made up on purpose (e.g. `sakaa` for サッカー, with the doubled sound
           * dropped). It points at no taught item, so the build only checks it never equals the answer.
           */
          decoy: z.boolean().optional(),
        }),
      )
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

/**
 * Lecture ("Bài giảng"): the teacher's explanation that comes before the cards. It is made of a few
 * block types so each lesson can be shown differently (text, big glyph tiles, examples with audio,
 * a comparison table, a list, a callout, a summary) and every block can be checked at build time.
 */
const textBlock = z.object({
  type: z.literal('text'),
  heading: z.string().min(1).max(60).optional(),
  /** Paragraphs are separated by a blank line. */
  body: z.string().min(1).max(700),
});
const glyphsBlock = z.object({
  type: z.literal('glyphs'),
  heading: z.string().min(1).max(60).optional(),
  items: z
    .array(z.object({ ch: z.string().min(1).max(12), caption: z.string().max(40).optional() }))
    .min(1)
    .max(12),
});
const examplesBlock = z.object({
  type: z.literal('examples'),
  heading: z.string().min(1).max(60).optional(),
  items: z
    .array(
      z.object({
        jp: z.string().min(1).max(80),
        romaji: z.string().max(80).optional(),
        vi: z.string().min(1).max(100),
        /** Text to speak when it differs from `jp`. */
        speak: z.string().max(80).optional(),
      }),
    )
    .min(1)
    .max(6),
});
const compareBlock = z.object({
  type: z.literal('compare'),
  heading: z.string().min(1).max(60).optional(),
  columns: z.tuple([z.string().min(1).max(30), z.string().min(1).max(30)]),
  rows: z
    .array(z.tuple([z.string().min(1).max(60), z.string().min(1).max(60)]))
    .min(1)
    .max(8),
});
const listBlock = z.object({
  type: z.literal('list'),
  heading: z.string().min(1).max(60).optional(),
  ordered: z.boolean().optional(),
  items: z.array(z.string().min(1).max(160)).min(1).max(8),
});
const calloutBlock = z.object({
  type: z.literal('callout'),
  tone: z.enum(['tip', 'watch', 'culture']),
  body: z.string().min(1).max(400),
});
const summaryBlock = z.object({
  type: z.literal('summary'),
  items: z.array(z.string().min(1).max(120)).min(1).max(5),
});
export const lectureBlockSchema = z.discriminatedUnion('type', [
  textBlock,
  glyphsBlock,
  examplesBlock,
  compareBlock,
  listBlock,
  calloutBlock,
  summaryBlock,
]);
export type LectureBlock = z.infer<typeof lectureBlockSchema>;

const lectureStepSchema = z.object({
  kind: z.literal('lecture'),
  label: z.string().min(1).max(20),
  title: z.string().min(1).max(80),
  /** One-sentence goal shown under the title. */
  lead: z.string().min(1).max(200).optional(),
  /** Rough reading time in minutes, shown to the learner. */
  minutes: z.number().int().min(1).max(10).optional(),
  blocks: z.array(lectureBlockSchema).min(2).max(10),
});

const quizStepSchema = z.object({
  kind: z.literal('quiz'),
  label: z.string().min(1).max(20),
  questions: z.array(questionSchema).min(1).max(20),
});

export const lessonSchema = z.object({
  schemaVersion: z.literal(1),
  code: codeSchema,
  /** `kana` lessons teach characters; `word` lessons teach vocabulary (not used by Practice). */
  itemKind: z.enum(['kana', 'word']).default('kana'),
  unit: z.string().min(1).max(80),
  title: z.string().min(1).max(40),
  steps: z
    .array(z.discriminatedUnion('kind', [lectureStepSchema, learnStepSchema, quizStepSchema]))
    .min(1)
    .max(8),
});

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonStep = Lesson['steps'][number];
export type LectureStep = Extract<LessonStep, { kind: 'lecture' }>;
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
      /** `word` items are shown with their meaning and are left out of Practice drills. */
      kind: z.enum(['kana', 'word']).default('kana'),
      /** Lesson that teaches it. */
      lesson: codeSchema,
    }),
  ),
});
export type CharIndex = z.infer<typeof charIndexSchema>;
export type CharInfo = CharIndex['chars'][string];

/** Label of the real-life words in the character index (review shows them next to kana). */
export const REAL_LIFE_INDEX_GROUP = 'Đời thường';

const wordSchema = z.object({
  /** e.g. `rl.deguchi`. Also the review item code, so it must stay stable. */
  code: codeSchema,
  /** As written on the sign, e.g. `出口`. */
  ch: z.string().min(1).max(8),
  /** Reading in kana. Equal to `ch` for words written in kana only. */
  reading: z.string().min(1).max(16),
  romaji: z.string().min(1).max(24),
  /** Vietnamese meaning; for station names the Latin spelling. */
  meaning: z.string().min(1).max(40),
  /** Decorative line colour of a station sign. */
  accent: z.enum(['red', 'green', 'blue', 'gold']).optional(),
});

const situationBase = {
  code: codeSchema,
  /** Where the learner is, e.g. "Ở ga tàu". */
  place: z.string().min(1).max(30),
  prompt: z.string().min(1).max(160),
  tip: z.string().max(200).optional(),
};

const signSituationSchema = z.object({
  ...situationBase,
  kind: z.literal('sign'),
  /** Small caps line above the prompt, e.g. "BẠN ĐANG ĐỨNG Ở GA". */
  scene: z.string().min(1).max(40),
  board: z.object({
    tone: z.enum(['green', 'blue', 'red', 'dark']),
    arrow: z.boolean().default(false),
  }),
  /** The word written on the board; the first of the two cards. */
  answer: codeSchema,
  /** A look-alike or opposite shown as the second card. */
  other: codeSchema,
});

const menuSituationSchema = z.object({
  ...situationBase,
  kind: z.literal('menu'),
  /** Heading of the menu board, e.g. `お品書き`. */
  title: z.string().min(1).max(12),
  /** Price in yen; 0 means free. */
  rows: z
    .array(z.object({ word: codeSchema, price: z.number().int().min(0).max(100000) }))
    .min(2)
    .max(6),
  options: z.array(codeSchema).min(2).max(4),
  answer: codeSchema,
});

const stationSituationSchema = z.object({
  ...situationBase,
  kind: z.literal('station'),
  /** Station already passed, shown at the start of the route. Optional. */
  from: codeSchema.optional(),
  options: z.array(codeSchema).min(2).max(4),
  answer: codeSchema,
});

const situationSchema = z.discriminatedUnion('kind', [
  signSituationSchema,
  menuSituationSchema,
  stationSituationSchema,
]);

export const realLifeGroupSchema = z
  .object({
    schemaVersion: z.literal(1),
    /** Also the route segment: `sign`, `menu`, `station`. */
    code: codeSchema,
    /** Position on the hub. */
    order: z.number().int().positive(),
    title: z.string().min(1).max(30),
    blurb: z.string().min(1).max(60),
    /** One character shown in the hub tile. */
    glyph: z.string().min(1).max(2),
    tone: z.enum(['brand', 'gold', 'rose']),
    /** Opens once every lesson of this roadmap phase is done. Absent = open from the start. */
    unlock: z.object({ phase: z.number().int().positive() }).optional(),
    /** A Japanese speaker has checked the text. The build warns while false (launch checklist). */
    reviewed: z.boolean(),
    words: z.array(wordSchema).min(2).max(40),
    situations: z.array(situationSchema).min(1).max(12),
  })
  .superRefine((g, ctx) => {
    const issue = (message: string, path: (string | number)[]) =>
      ctx.addIssue({ code: 'custom', message, path });
    const words = new Map(g.words.map((w) => [w.code, w]));
    if (words.size !== g.words.length) issue('duplicate word code', ['words']);
    const used = new Set<string>();
    const need = (code: string, path: (string | number)[]) => {
      used.add(code);
      if (!words.has(code)) issue(`unknown word ${code}`, path);
    };
    const codes = g.situations.map((s) => s.code);
    if (new Set(codes).size !== codes.length) issue('duplicate situation code', ['situations']);
    for (const [i, s] of g.situations.entries()) {
      const at = (k: string) => ['situations', i, k];
      if (!s.code.startsWith(`${g.code}.`))
        issue(`${s.code} must start with "${g.code}."`, at('code'));
      need(s.answer, at('answer'));
      if (s.kind === 'sign') {
        need(s.other, at('other'));
        if (s.other === s.answer) issue('other equals answer', at('other'));
      } else {
        s.options.forEach((o, j) => need(o, [...at('options'), j]));
        if (new Set(s.options).size !== s.options.length) issue('duplicate option', at('options'));
        if (!s.options.includes(s.answer)) issue('answer not in options', at('answer'));
        if (s.kind === 'menu') {
          s.rows.forEach((r, j) => need(r.word, [...at('rows'), j, 'word']));
          const rowWords = new Set(s.rows.map((r) => r.word));
          if (!s.options.every((o) => rowWords.has(o)))
            issue('option missing from rows', at('rows'));
        } else if (s.from) {
          need(s.from, at('from'));
        }
      }
    }
    for (const w of g.words)
      if (!used.has(w.code)) issue(`word ${w.code} is never used`, ['words']);
  });

export type RealLifeWord = z.infer<typeof wordSchema>;
export type RealLifeSituation = z.infer<typeof situationSchema>;
export type RealLifeGroup = z.infer<typeof realLifeGroupSchema>;

export const manifestSchema = z.object({
  schemaVersion: z.literal(1),
  version: z.string().min(1),
  roadmap: z.string().startsWith('/content/'),
  chars: z.string().startsWith('/content/'),
  lessons: z.record(
    codeSchema,
    z.object({ title: z.string(), path: z.string().startsWith('/content/') }),
  ),
  /** Absent in manifests saved before real-life content existed. */
  realLife: z
    .record(codeSchema, z.object({ title: z.string(), path: z.string().startsWith('/content/') }))
    .default({}),
});
export type Manifest = z.infer<typeof manifestSchema>;
