import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { realLifeGroupSchema, roadmapSchema } from '@/lib/content/schema';
import { buildHub, isPhaseDone, nextAfter, situationWords } from './model';

const load = (c: string) =>
  realLifeGroupSchema.parse(JSON.parse(readFileSync(`content/real-life/${c}.json`, 'utf8')));
const groups = ['sign', 'menu', 'station'].map(load);
const roadmap = roadmapSchema.parse(JSON.parse(readFileSync('content/roadmap.json', 'utf8')));
const base = {
  groups,
  roadmap,
  completedLessons: new Set<string>(),
  unlockAll: false,
  finished: new Set<string>(),
};

describe('situationWords', () => {
  it('should list the words of each situation kind', () => {
    const [sign] = groups[0]!.situations;
    const [menu] = groups[1]!.situations;
    const [, station] = groups[2]!.situations;
    expect(situationWords(sign!)).toEqual(['rl.deguchi', 'rl.iriguchi']);
    expect(situationWords(menu!)).toHaveLength(4);
    expect(situationWords(station!)).toEqual(['rl.tokyo', 'rl.shinjuku', 'rl.ueno']);
  });
});

describe('buildHub', () => {
  it('should count finished situations per group and the different words met', () => {
    const hub = buildHub({ ...base, finished: new Set(['sign.1', 'sign.2']) });
    expect(hub.groups.map((g) => [g.code, g.done, g.total])).toEqual([
      ['sign', 2, 5],
      ['menu', 0, 4],
      ['station', 0, 4],
    ]);
    expect(hub.wordsMet).toBe(4); // 出口 入口 男 女
  });

  it('should not count a word twice when two situations share it', () => {
    const hub = buildHub({ ...base, finished: new Set(['menu.1', 'menu.2']) });
    // みず appears in both menus
    expect(hub.wordsMet).toBe(7);
  });

  it('should continue at the first unfinished situation, or restart when all are done', () => {
    const some = buildHub({ ...base, finished: new Set(['sign.1', 'sign.3']) });
    expect(some.groups[0]!.nextSituation).toBe('sign.2');
    const all = buildHub({ ...base, finished: new Set(groups[1]!.situations.map((s) => s.code)) });
    expect(all.groups[1]!.nextSituation).toBe('menu.1');
  });

  it('should keep the station group closed until phase 3 is done', () => {
    expect(buildHub(base).groups[2]!.lockedUntilPhase).toBe(3);
    expect(buildHub(base).groups[0]!.lockedUntilPhase).toBeNull();
  });

  it('should open every group when the switch is on', () => {
    expect(buildHub({ ...base, unlockAll: true }).groups[2]!.lockedUntilPhase).toBeNull();
  });
});

describe('isPhaseDone', () => {
  const lessons = roadmap.phases[0]!.units.flatMap((u) => u.lessons.map((l) => l.code));
  it('should be done only when every lesson of the phase is completed', () => {
    expect(isPhaseDone(roadmap, 1, new Set(lessons))).toBe(true);
    expect(isPhaseDone(roadmap, 1, new Set(lessons.slice(1)))).toBe(false);
  });
  it('should stay closed for a phase that has no lessons yet or does not exist', () => {
    expect(isPhaseDone(roadmap, 3, new Set(lessons))).toBe(false);
    expect(isPhaseDone(roadmap, 99, new Set(lessons))).toBe(false);
  });
});

describe('nextAfter', () => {
  it('should return the following situation and null after the last', () => {
    const g = groups[1]!;
    expect(nextAfter(g, 'menu.1')?.code).toBe('menu.2');
    expect(nextAfter(g, 'menu.4')).toBeNull();
  });
});
