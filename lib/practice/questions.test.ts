import { describe, expect, it } from 'vitest';
import { buildQuestions, estimateMinutes } from './questions';

const pool = ['hira.ka', 'hira.ki', 'hira.ku', 'hira.ke', 'hira.ko'];
/** Small deterministic generator. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('buildQuestions', () => {
  it('returns the requested number of questions', () => {
    expect(buildQuestions(pool, { mode: 'listen', count: 10, optionCount: 4 })).toHaveLength(10);
  });

  it('always includes the answer once, with distinct options from the pool', () => {
    for (const q of buildQuestions(pool, {
      mode: 'read',
      count: 20,
      optionCount: 4,
      random: seeded(7),
    })) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.code);
      expect(q.options.every((c) => pool.includes(c))).toBe(true);
    }
  });

  it('asks every character once before repeating any', () => {
    const qs = buildQuestions(pool, {
      mode: 'listen',
      count: 5,
      optionCount: 4,
      random: seeded(3),
    });
    expect(new Set(qs.map((q) => q.code)).size).toBe(5);
  });

  it('never asks the same character twice in a row', () => {
    for (let seed = 1; seed < 30; seed++) {
      const codes = buildQuestions(pool, {
        mode: 'listen',
        count: 20,
        optionCount: 4,
        random: seeded(seed),
      }).map((q) => q.code);
      codes.forEach((c, i) => i > 0 && expect(c).not.toBe(codes[i - 1]));
    }
  });

  it('shrinks the option count to the characters available', () => {
    const [q] = buildQuestions(['a', 'b', 'c'], { mode: 'listen', count: 1, optionCount: 4 });
    expect(q!.options).toHaveLength(3);
  });

  it('handles an empty pool and a zero count', () => {
    expect(buildQuestions([], { mode: 'listen', count: 5, optionCount: 4 })).toEqual([]);
    expect(buildQuestions(pool, { mode: 'listen', count: 0, optionCount: 4 })).toEqual([]);
  });
});

describe('estimateMinutes', () => {
  it('rounds to whole minutes, at least one', () => {
    expect(estimateMinutes(10, 24)).toBe(4);
    expect(estimateMinutes(5, 24)).toBe(2);
    expect(estimateMinutes(20, 24)).toBe(8);
    expect(estimateMinutes(1, 5)).toBe(1);
  });
});
