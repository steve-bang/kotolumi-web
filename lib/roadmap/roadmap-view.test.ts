import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { roadmapSchema, type Roadmap } from '@/lib/content/schema';
import type { Progress } from '@/lib/repo';
import { buildRoadmapView, lessonAfter } from './roadmap-view';

const base = roadmapSchema.parse(
  JSON.parse(readFileSync('tests/fixtures/content/roadmap.json', 'utf8')),
);
const doneAt = { toDate: () => new Date('2026-12-10') };
const done = (): Progress => ({ stepIndex: 0, completedAt: doneAt });
const started = (stepIndex: number): Progress => ({ stepIndex });
const map = (o: Record<string, Progress>) => new Map(Object.entries(o));
const statuses = (r: Roadmap, p: Record<string, Progress>) =>
  buildRoadmapView(r, map(p)).phases[0]!.units[0]!.lessons.map((l) => l.status);

describe('buildRoadmapView – lesson status', () => {
  it('should unlock only the first lesson for a new learner', () => {
    // 2nd has no content yet, but it is locked behind the 1st; 3rd likewise.
    expect(statuses(base, {})).toEqual(['available', 'locked', 'locked']);
  });
  it('should mark a started lesson as current with its percentage', () => {
    const v = buildRoadmapView(base, map({ 'lesson.hira-k': started(1) }));
    const first = v.phases[0]!.units[0]!.lessons[0]!;
    expect(first).toMatchObject({ status: 'current', percent: 50 });
    expect(v.next?.entry.code).toBe('lesson.hira-k');
    expect(v.hasProgress).toBe(true);
  });
  it('should show an unlocked lesson without content as "soon" and offer nothing next', () => {
    const v = buildRoadmapView(base, map({ 'lesson.hira-k': done() }));
    expect(v.phases[0]!.units[0]!.lessons.map((l) => l.status)).toEqual(['done', 'soon', 'locked']);
    expect(v.next).toBeNull();
  });
  it('should count lessons still to finish before a locked one', () => {
    const lessons = buildRoadmapView(base, map({})).phases[0]!.units[0]!.lessons;
    expect(lessons.map((l) => l.pendingBefore)).toEqual([0, 1, 2]);
  });
  it('should treat a completed lesson as done even when a replay set stepIndex', () => {
    expect(statuses(base, { 'lesson.hira-k': { stepIndex: 1, completedAt: doneAt } })[0]).toBe(
      'done',
    );
  });
  it('should clamp the percentage', () => {
    const v = buildRoadmapView(base, map({ 'lesson.hira-k': started(9) }));
    expect(v.phases[0]!.units[0]!.lessons[0]!.percent).toBe(100);
  });
});

describe('buildRoadmapView – phases and totals', () => {
  it('should keep exactly one active phase and lock the rest', () => {
    const v = buildRoadmapView(base, map({}));
    expect(v.phases.map((p) => p.status)).toEqual([
      'active',
      'locked',
      'locked',
      'locked',
      'locked',
      'locked',
      'locked',
    ]);
  });
  it('should compute overall percent over planned lessons only', () => {
    const v = buildRoadmapView(base, map({ 'lesson.hira-k': done() }));
    expect(v.overallPercent).toBe(Math.round((1 / (35 + 25 + 73 + 79)) * 100));
    expect(v.phases[0]!.doneCount).toBe(1);
  });
  it('should finish a phase only when all planned lessons exist and are done', () => {
    const tiny: Roadmap = structuredClone(base);
    tiny.phases[0]!.plannedLessons = 3;
    const all = Object.fromEntries(tiny.phases[0]!.units[0]!.lessons.map((l) => [l.code, done()]));
    const v = buildRoadmapView(tiny, map(all));
    expect(v.phases[0]!.status).toBe('done');
    expect(v.phases[1]!.status).toBe('active');
  });
  it('should not mark a phase done while planned lessons are missing from the roadmap', () => {
    const all = Object.fromEntries(base.phases[0]!.units[0]!.lessons.map((l) => [l.code, done()]));
    expect(buildRoadmapView(base, map(all)).phases[0]!.status).toBe('active');
  });
  it('should report no progress for an untouched roadmap', () => {
    expect(buildRoadmapView(base, map({})).hasProgress).toBe(false);
  });
});

describe('lessonAfter', () => {
  it('should return the following lesson only when its content exists', () => {
    expect(lessonAfter(base, 'lesson.hira-k')).toBeNull(); // hira-s has no content yet
    const withContent: Roadmap = structuredClone(base);
    withContent.phases[0]!.units[0]!.lessons[1]!.steps = ['Học'];
    expect(lessonAfter(withContent, 'lesson.hira-k')?.code).toBe('lesson.hira-s');
    expect(lessonAfter(base, 'lesson.unknown')).toBeNull();
  });
});
