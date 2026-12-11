import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildContent } from './build';
import type { CharIndex, Lesson, Roadmap } from './schema';

// The real curriculum in content/, not the frozen e2e fixture.
const read = (path: string) => readFileSync(path, 'utf8');
const lessonFiles = readdirSync('content/lessons')
  .filter((f) => f.endsWith('.json'))
  .map((file) => ({ file, json: read(`content/lessons/${file}`) }));
const realLife = readdirSync('content/real-life')
  .filter((f) => f.endsWith('.json'))
  .map((file) => ({ file, json: read(`content/real-life/${file}`) }));
const built = buildContent({
  lessons: lessonFiles,
  roadmap: read('content/roadmap.json'),
  realLife,
});
const body = <T>(suffix: string) =>
  JSON.parse(built.find((f) => f.path.endsWith(suffix))!.body) as T;
const roadmap = body<Roadmap>('/roadmap.json');
const index = body<CharIndex>('/chars.json');
const lessons = lessonFiles.map((f) => JSON.parse(f.json) as Lesson);

// Characters that sound the same to a learner, so they must not be offered side by side.
const sound = (romaji: string) => (romaji === 'wo' ? 'o' : romaji);

const SCRIPTS = [
  { name: 'Hiragana', prefix: 'hira.', phase: 0, comingSoon: 0, singles: /^[あ-ん]$/ },
  { name: 'Katakana', prefix: 'kata.', phase: 1, comingSoon: 2, singles: /^[ア-ン]$/ },
];

describe.each(SCRIPTS)('$name curriculum', ({ name, prefix, phase, comingSoon, singles }) => {
  const chars = Object.entries(index.chars).filter(([code]) => code.startsWith(prefix));
  const mine = lessons.filter((l) => l.code.startsWith(`lesson.${prefix.slice(0, 4)}-`));
  const questions = mine.flatMap((l) =>
    l.steps.flatMap((s) => (s.kind === 'quiz' ? s.questions : [])),
  );

  it('should teach 46 basic, 23 voiced and 33 combined characters, each once', () => {
    expect(chars).toHaveLength(102);
    const kana = chars.map(([, c]) => c.ch);
    expect(new Set(kana).size).toBe(102);
    expect(chars.every(([, c]) => c.group === name)).toBe(true);
    expect(kana.filter((ch) => /[ゃゅょャュョ]/.test(ch))).toHaveLength(33);
    expect(kana.filter((ch) => singles.test(ch))).toHaveLength(69);
  });

  it('should list every written lesson in the roadmap and plan for the ones still to come', () => {
    const entry = roadmap.phases[phase]!;
    const listed = entry.units.flatMap((u) => u.lessons);
    expect(listed.filter((l) => l.steps)).toHaveLength(mine.length);
    expect(listed.filter((l) => !l.steps)).toHaveLength(comingSoon);
    expect(entry.plannedLessons).toBe(listed.length);
  });

  it('should ask about every character it teaches at least once', () => {
    const asked = new Set(questions.map((q) => q.answer));
    expect(chars.map(([code]) => code).filter((code) => !asked.has(code))).toEqual([]);
  });

  it('should never offer two characters that sound the same in one question', () => {
    const clashes = questions
      .filter((q) => {
        const sounds = q.options.map((o) => sound(index.chars[o.code]!.romaji));
        return new Set(sounds).size !== sounds.length;
      })
      .map((q) => q.code);
    expect(clashes).toEqual([]);
  });

  it('should word reading questions with the right sound and word questions with the right glyph', () => {
    const wrong: string[] = [];
    for (const q of questions) {
      const answer = index.chars[q.answer]!;
      if (!q.prompt.startsWith('Từ "')) {
        if (!q.prompt.includes(`"${answer.romaji}"`)) wrong.push(q.code);
        continue;
      }
      const word = /^Từ "([^"]+)"/.exec(q.prompt)![1]!;
      const others = q.options.filter((o) => o.code !== q.answer);
      if (!word.includes(answer.ch) || others.some((o) => word.includes(o.ch))) wrong.push(q.code);
    }
    expect(wrong).toEqual([]);
  });

  it('should keep lessons short: review lessons up to 20 questions, learning lessons up to 12', () => {
    for (const l of mine) {
      const q = l.steps.flatMap((s) => (s.kind === 'quiz' ? s.questions : []));
      const learns = l.steps.some((s) => s.kind === 'learn');
      expect(q.length, l.code).toBeGreaterThanOrEqual(3);
      expect(q.length, l.code).toBeLessThanOrEqual(learns ? 12 : 20);
    }
  });
});

describe('quiz options', () => {
  it('should include review-only lessons whose options come from earlier lessons', () => {
    // buildContent throws otherwise; this pins that the check is exercised on the real data.
    expect(lessons.some((l) => l.steps.every((s) => s.kind === 'quiz'))).toBe(true);
  });
});
