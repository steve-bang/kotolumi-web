/** How a question is asked: hear a sound and pick the character, or see a character and pick its reading. */
export const PRACTICE_MODES = ['listen', 'read'] as const;
export type PracticeMode = (typeof PRACTICE_MODES)[number];

export interface Question {
  mode: PracticeMode;
  /** The character being asked about. */
  code: string;
  /** Option codes in display order, always including `code`. */
  options: string[];
}

export interface BuildOptions {
  mode: PracticeMode;
  count: number;
  optionCount: number;
  /** Returns a number in [0, 1). Injected so tests are deterministic. */
  random?: () => number;
}

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * Builds a session from the characters the learner has learned (`pool`). Every character is asked
 * once before any repeats, and the same one never comes twice in a row. Distractors are other
 * learned characters, so a question never shows something the learner has not met.
 */
export function buildQuestions(pool: readonly string[], o: BuildOptions): Question[] {
  const random = o.random ?? Math.random;
  const unique = [...new Set(pool)];
  if (unique.length === 0 || o.count <= 0) return [];
  const optionCount = Math.min(Math.max(o.optionCount, 2), unique.length);

  const order: string[] = [];
  while (order.length < o.count) {
    let round = shuffle(unique, random);
    const last = order.at(-1);
    if (last !== undefined && round[0] === last && round.length > 1) {
      round = [...round.slice(1), round[0]!];
    }
    order.push(...round);
  }

  return order.slice(0, o.count).map((code) => {
    const distractors = shuffle(
      unique.filter((c) => c !== code),
      random,
    ).slice(0, optionCount - 1);
    return { mode: o.mode, code, options: shuffle([code, ...distractors], random) };
  });
}

/** Estimated minutes for a session, never below one. */
export function estimateMinutes(count: number, secondsPerQuestion: number): number {
  return Math.max(1, Math.round((count * secondsPerQuestion) / 60));
}
