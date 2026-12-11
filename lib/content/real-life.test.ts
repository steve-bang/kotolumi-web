import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildContent, type RawContent } from './build';
import { realLifeGroupSchema } from './schema';

type Json = ReturnType<typeof JSON.parse>;

const dir = 'content/real-life';
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
const group = (name: string): Json => JSON.parse(readFileSync(`${dir}/${name}.json`, 'utf8'));

function raw(realLife: { file: string; json: Json }[]): RawContent {
  return {
    lessons: [
      {
        file: 'lesson.hira-k.json',
        json: readFileSync('tests/fixtures/content/lessons/lesson.hira-k.json', 'utf8'),
      },
    ],
    roadmap: readFileSync('tests/fixtures/content/roadmap.json', 'utf8'),
    realLife: realLife.map((r) => ({ file: r.file, json: JSON.stringify(r.json) })),
  };
}

describe('content/real-life', () => {
  it.each(files)('%s should satisfy the schema', (file) => {
    const parsed = realLifeGroupSchema.safeParse(
      JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')),
    );
    expect(parsed.error?.issues ?? []).toEqual([]);
  });

  it('should match the counts the hub design shows', () => {
    expect(group('sign').situations).toHaveLength(5);
    expect(group('menu').situations).toHaveLength(4);
    expect(group('station').situations).toHaveLength(4);
  });
});

describe('real-life validation', () => {
  const bad = (edit: (g: Json) => void) => {
    const g = group('menu');
    edit(g);
    return realLifeGroupSchema.safeParse(g);
  };

  it('should reject an answer that is not among the options', () => {
    expect(bad((g) => (g.situations[0].answer = 'rl.mizu')).success).toBe(false);
  });
  it('should reject a reference to an unknown word', () => {
    expect(bad((g) => (g.situations[0].options[0] = 'rl.nothing')).success).toBe(false);
  });
  it('should reject a word no situation uses', () => {
    expect(
      bad((g) =>
        g.words.push({
          code: 'rl.unused',
          ch: 'x',
          reading: 'x',
          romaji: 'x',
          meaning: 'x',
        }),
      ).success,
    ).toBe(false);
  });
  it('should reject situation codes outside the group', () => {
    expect(bad((g) => (g.situations[0].code = 'sign.9')).success).toBe(false);
  });
  it('should reject an option that is missing from the menu rows', () => {
    expect(bad((g) => g.situations[0].rows.splice(0, 1)).success).toBe(false);
  });
});

describe('buildContent – real life', () => {
  const all = ['sign', 'menu', 'station'].map((c) => ({ file: `${c}.json`, json: group(c) }));

  it('should emit one file per group and list them in the manifest', () => {
    const out = buildContent(raw(all));
    const manifest = JSON.parse(out.find((f) => f.path === 'content/manifest.json')!.body);
    expect(Object.keys(manifest.realLife)).toEqual(['sign', 'menu', 'station']);
    for (const e of Object.values<{ path: string }>(manifest.realLife)) {
      expect(out.some((f) => `/${f.path}` === e.path)).toBe(true);
    }
  });

  it('should add the words to the character index for review', () => {
    const out = buildContent(raw(all));
    const manifest = JSON.parse(out.find((f) => f.path === 'content/manifest.json')!.body);
    const index = JSON.parse(out.find((f) => `/${f.path}` === manifest.chars)!.body);
    expect(index.chars['rl.deguchi']).toMatchObject({
      ch: '出口',
      romaji: 'でぐち · deguchi',
      example: 'Cửa ra',
      group: 'Đời thường',
    });
    expect(index.chars['rl.ramen'].romaji).toBe('rāmen'); // kana word: the reading is the word itself
  });

  it('should refuse the same word in two groups', () => {
    const menu = group('menu');
    const sign = group('sign');
    sign.words.push(menu.words[0]);
    expect(() =>
      buildContent(
        raw([
          { file: 'sign.json', json: sign },
          { file: 'menu.json', json: menu },
        ]),
      ),
    ).toThrow();
  });

  it('should refuse a file whose name differs from its code', () => {
    expect(() => buildContent(raw([{ file: 'x.json', json: group('menu') }]))).toThrow(
      /named menu/,
    );
  });
});
