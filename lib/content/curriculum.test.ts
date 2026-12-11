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
const hira = Object.entries(index.chars).filter(([, c]) => c.group === 'Hiragana');

// Characters that sound the same to a learner, so they must not be offered side by side.
const sound = (romaji: string) => (romaji === 'wo' ? 'o' : romaji);

describe('Hiragana curriculum (phase 1)', () => {
  it('should teach 46 basic, 23 voiced and 33 combined characters, each once', () => {
    expect(hira).toHaveLength(102);
    const kana = hira.map(([, c]) => c.ch);
    expect(new Set(kana).size).toBe(102);
    const small = kana.filter((ch) => /[ゃゅょ]/.test(ch));
    expect(small).toHaveLength(33);
    expect(kana.filter((ch) => /^[あ-ん]$/.test(ch))).toHaveLength(69);
  });

  it('should list every lesson in the roadmap and plan exactly as many as exist', () => {
    const phase = roadmap.phases[0]!;
    const listed = phase.units.flatMap((u) => u.lessons);
    expect(listed).toHaveLength(lessons.length);
    expect(phase.plannedLessons).toBe(listed.length);
    expect(listed.every((l) => l.steps)).toBe(true);
  });

  it('should ask about every character it teaches at least once', () => {
    const asked = new Set(
      lessons.flatMap((l) =>
        l.steps.flatMap((s) => (s.kind === 'quiz' ? s.questions.map((q) => q.answer) : [])),
      ),
    );
    const missing = hira.map(([code]) => code).filter((code) => !asked.has(code));
    expect(missing).toEqual([]);
  });

  it('should never offer two characters that sound the same in one question', () => {
    const clashes: string[] = [];
    for (const l of lessons)
      for (const s of l.steps)
        if (s.kind === 'quiz')
          for (const q of s.questions) {
            const sounds = q.options.map((o) => sound(index.chars[o.code]!.romaji));
            if (new Set(sounds).size !== sounds.length) clashes.push(q.code);
          }
    expect(clashes).toEqual([]);
  });

  it('should word reading questions with the right sound and word questions with the right glyph', () => {
    const wrong: string[] = [];
    for (const l of lessons)
      for (const s of l.steps) {
        if (s.kind !== 'quiz') continue;
        for (const q of s.questions) {
          const answer = index.chars[q.answer]!;
          const asksWord = q.prompt.startsWith('Từ "');
          if (!asksWord && !q.prompt.includes(`"${answer.romaji}"`)) wrong.push(q.code);
          if (asksWord) {
            const word = /^Từ "([^"]+)"/.exec(q.prompt)![1]!;
            const others = q.options.filter((o) => o.code !== q.answer);
            if (!word.includes(answer.ch) || others.some((o) => word.includes(o.ch)))
              wrong.push(q.code);
          }
        }
      }
    expect(wrong).toEqual([]);
  });

  it('should only quiz on characters taught by the same or an earlier lesson', () => {
    // buildContent throws otherwise; this pins that the check is exercised on the real data.
    expect(lessons.some((l) => l.steps.every((s) => s.kind === 'quiz'))).toBe(true);
  });

  it('should keep review lessons to at most 20 questions and learning lessons to at most 12', () => {
    for (const l of lessons) {
      const q = l.steps.flatMap((s) => (s.kind === 'quiz' ? s.questions : []));
      const learns = l.steps.some((s) => s.kind === 'learn');
      expect(q.length, l.code).toBeGreaterThanOrEqual(3);
      expect(q.length, l.code).toBeLessThanOrEqual(learns ? 12 : 20);
    }
  });
});
