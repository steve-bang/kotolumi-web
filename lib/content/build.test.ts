import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildContent } from './build';

const real = readFileSync('content/lessons/lesson.hira-k.json', 'utf8');
type Json = ReturnType<typeof JSON.parse>;
const mutate = (fn: (l: Json) => void) => {
  const l = JSON.parse(real) as Json;
  fn(l);
  return JSON.stringify(l);
};

describe('buildContent', () => {
  it('should emit versioned lesson files and a manifest pointing at them', () => {
    const files = buildContent([{ file: 'lesson.hira-k.json', json: real }]);
    const manifest = JSON.parse(files.find((f) => f.path === 'content/manifest.json')!.body);
    const entry = manifest.lessons['lesson.hira-k'];
    expect(entry.path).toBe(`/content/v${manifest.version}/lessons/lesson.hira-k.json`);
    expect(files.some((f) => `/${f.path}` === entry.path)).toBe(true);
  });
  it('should produce a stable version for identical content and a new one when it changes', () => {
    const v = (json: string) =>
      JSON.parse(
        buildContent([{ file: 'lesson.hira-k.json', json }]).find((f) =>
          f.path.endsWith('manifest.json'),
        )!.body,
      ).version;
    expect(v(real)).toBe(v(real));
    expect(v(mutate((l) => (l.title = 'か')))).not.toBe(v(real));
  });
  it('should reject a question whose answer is not among its options', () => {
    const bad = mutate((l) => (l.steps[1].questions[0].answer = 'hira.xx'));
    expect(() => buildContent([{ file: 'lesson.hira-k.json', json: bad }])).toThrow(
      /answer not in options/,
    );
  });
  it('should reject quiz options that the lesson never teaches', () => {
    const bad = mutate((l) => (l.steps[1].questions[0].options[1].code = 'hira.sa'));
    expect(() => buildContent([{ file: 'lesson.hira-k.json', json: bad }])).toThrow(/not taught/);
  });
  it('should reject duplicate lesson codes', () => {
    expect(() =>
      buildContent([
        { file: 'lesson.hira-k.json', json: real },
        { file: 'lesson.hira-k.json', json: real },
      ]),
    ).toThrow(/Duplicate/);
  });
  it('should reject a next pointer to an unknown lesson', () => {
    const bad = mutate((l) => (l.next = { code: 'lesson.nope', title: 'x', minutes: 5 }));
    expect(() => buildContent([{ file: 'lesson.hira-k.json', json: bad }])).toThrow(
      /unknown lesson/,
    );
  });
});

describe('buildContent file naming', () => {
  it('should require the file name to match the lesson code', () => {
    expect(() => buildContent([{ file: 'wrong.json', json: real }])).toThrow(/must be named/);
  });
});
