import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildContent, type RawContent } from './build';

const lessonJson = readFileSync('tests/fixtures/content/lessons/lesson.hira-k.json', 'utf8');
const roadmapJson = readFileSync('tests/fixtures/content/roadmap.json', 'utf8');
type Json = ReturnType<typeof JSON.parse>;

function content(
  opts: { lesson?: (l: Json) => void; roadmap?: (r: Json) => void } = {},
): RawContent {
  const l = JSON.parse(lessonJson) as Json;
  const r = JSON.parse(roadmapJson) as Json;
  opts.lesson?.(l);
  opts.roadmap?.(r);
  return {
    lessons: [{ file: 'lesson.hira-k.json', json: JSON.stringify(l) }],
    roadmap: JSON.stringify(r),
  };
}
const firstEntry = (r: Json) => r.phases[0].units[0].lessons[0];
const version = (raw: RawContent) =>
  JSON.parse(buildContent(raw).find((f) => f.path.endsWith('manifest.json'))!.body).version;

describe('buildContent', () => {
  it('should emit versioned lesson + roadmap files and a manifest pointing at them', () => {
    const files = buildContent(content());
    const manifest = JSON.parse(files.find((f) => f.path === 'content/manifest.json')!.body);
    const lesson = manifest.lessons['lesson.hira-k'];
    expect(lesson.path).toBe(`/content/v${manifest.version}/lessons/lesson.hira-k.json`);
    expect(manifest.roadmap).toBe(`/content/v${manifest.version}/roadmap.json`);
    for (const url of [lesson.path, manifest.roadmap]) {
      expect(files.some((f) => `/${f.path}` === url)).toBe(true);
    }
  });
  it('should produce a stable version for identical content and a new one when it changes', () => {
    expect(version(content())).toBe(version(content()));
    expect(version(content({ lesson: (l) => (l.title = 'か') }))).not.toBe(version(content()));
    expect(version(content({ roadmap: (r) => (r.phases[0].title = 'X') }))).not.toBe(
      version(content()),
    );
  });
});

describe('buildContent – character index', () => {
  it('should index every taught character with its group and lesson', () => {
    const files = buildContent(content());
    const manifest = JSON.parse(files.find((f) => f.path === 'content/manifest.json')!.body);
    const index = JSON.parse(files.find((f) => `/${f.path}` === manifest.chars)!.body);
    expect(index.chars['hira.ka']).toMatchObject({
      ch: 'か',
      romaji: 'ka',
      group: 'Hiragana',
      lesson: 'lesson.hira-k',
    });
    expect(Object.keys(index.chars)).toHaveLength(5);
  });
});

describe('buildContent – lessons', () => {
  it('should reject a question whose answer is not among its options', () => {
    const raw = content({ lesson: (l) => (l.steps[1].questions[0].answer = 'hira.xx') });
    expect(() => buildContent(raw)).toThrow(/answer not in options/);
  });
  it('should reject quiz options that no lesson has taught yet', () => {
    const raw = content({ lesson: (l) => (l.steps[1].questions[0].options[1].code = 'hira.sa') });
    expect(() => buildContent(raw)).toThrow(/not taught/);
  });
  it('should require the file name to match the lesson code', () => {
    const raw = content();
    raw.lessons[0]!.file = 'wrong.json';
    expect(() => buildContent(raw)).toThrow(/must be named/);
  });
  it('should reject duplicate lesson codes', () => {
    const raw = content();
    raw.lessons.push({ ...raw.lessons[0]! });
    expect(() => buildContent(raw)).toThrow(/Duplicate/);
  });
});

describe('buildContent – roadmap', () => {
  it('should reject a lesson that is missing from the roadmap', () => {
    const raw = content({
      roadmap: (r) => (r.phases[0].units[0].lessons = r.phases[0].units[0].lessons.slice(1)),
    });
    expect(() => buildContent(raw)).toThrow(/not in the roadmap/);
  });
  it('should reject step labels that differ from the lesson file', () => {
    const raw = content({ roadmap: (r) => (firstEntry(r).steps = ['Học', 'Kiểm tra']) });
    expect(() => buildContent(raw)).toThrow(/differ from lesson file/);
  });
  it('should reject a roadmap entry with content but no step labels', () => {
    const raw = content({ roadmap: (r) => delete firstEntry(r).steps });
    expect(() => buildContent(raw)).toThrow(/no "steps"/);
  });
  it('should reject step labels for a lesson without a file', () => {
    const raw = content({ roadmap: (r) => (r.phases[0].units[0].lessons[1].steps = ['Học']) });
    expect(() => buildContent(raw)).toThrow(/no lesson file/);
  });
  it('should reject the same lesson listed twice', () => {
    const raw = content({
      roadmap: (r) => r.phases[0].units[0].lessons.push({ ...firstEntry(r) }),
    });
    expect(() => buildContent(raw)).toThrow(/twice/);
  });
  it('should reject a phase listing more lessons than planned', () => {
    const raw = content({ roadmap: (r) => (r.phases[0].plannedLessons = 2) });
    expect(() => buildContent(raw)).toThrow(/plans only/);
  });
});

describe('buildContent – quiz options across lessons', () => {
  it('should reject an option whose glyph differs from the one taught', () => {
    const raw = content({ lesson: (l) => (l.steps[1].questions[0].options[0].ch = 'さ') });
    expect(() => buildContent(raw)).toThrow(/shows "さ" but the lesson taught/);
  });
});
