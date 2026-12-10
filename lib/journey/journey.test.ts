import { describe, expect, it } from 'vitest';
import type { DayRecord } from '@/lib/repo/days.repo';
import type { ItemState } from '@/lib/srs/types';
import { evaluateAchievements } from './achievements';
import { levelFor } from './levels';
import { buildJourney, type JourneyInput } from './model';

const day = (d: string, o: Partial<DayRecord> = {}): DayRecord => ({
  day: d,
  lessons: 0,
  reviews: 0,
  minutes: 0,
  points: 0,
  ...o,
});
const item = (code: string, box: number, dueAt: string): ItemState => ({
  code,
  algo: 'leitner',
  box,
  dueAt: new Date(dueAt),
  lastReviewAt: null,
  reps: 0,
  lapses: 0,
});
const base: JourneyInput = {
  days: [],
  items: [],
  lessonsDone: 0,
  phase1Lessons: 35,
  today: '2026-12-10',
  now: new Date('2026-12-10T05:00:00Z'),
  config: { pointsPerLevel: 100, hiraganaTotal: 46, boxCount: 5, freezePerWeek: 1 },
};

describe('levelFor', () => {
  it('should start at level 1 and count points to the next level', () => {
    expect(levelFor(0, 100)).toEqual({ level: 1, toNext: 100 });
    expect(levelFor(240, 100)).toEqual({ level: 3, toNext: 60 });
    expect(levelFor(300, 100)).toEqual({ level: 4, toNext: 100 });
  });
  it('should survive nonsense', () => {
    expect(levelFor(-5, 100).level).toBe(1);
    expect(levelFor(50, 0).toNext).toBeGreaterThan(0);
  });
});

describe('evaluateAchievements', () => {
  const zero = { lessons: 0, points: 0, streak: 0, hiraMastered: 0, phase1Lessons: 0 };
  const totals = { hiragana: 46, phase1Lessons: 35 };
  it('should lock everything for a new learner and show progress', () => {
    const r = evaluateAchievements(zero, totals);
    expect(r.every((a) => !a.unlocked)).toBe(true);
    expect(r.find((a) => a.id === 'hiraMaster')).toMatchObject({ value: 0, target: 46 });
  });
  it('should unlock at the threshold and cap the shown value', () => {
    const r = evaluateAchievements(
      { ...zero, points: 240, streak: 3, lessons: 7, phase1Lessons: 7 },
      totals,
    );
    expect(r.filter((a) => a.unlocked).map((a) => a.id)).toEqual([
      'firstLesson',
      'points100',
      'streak3',
    ]);
    expect(r.find((a) => a.id === 'points100')!.value).toBe(100);
    expect(r.find((a) => a.id === 'phase1')).toMatchObject({ unlocked: false, value: 7 });
  });
  it('should never unlock against an empty total', () => {
    const r = evaluateAchievements({ ...zero, hiraMastered: 0 }, { hiragana: 0, phase1Lessons: 0 });
    expect(r.find((a) => a.id === 'hiraMaster')!.unlocked).toBe(false);
  });
});

describe('buildJourney', () => {
  it('should be empty before the first lesson', () => {
    const m = buildJourney(base);
    expect(m.isEmpty).toBe(true);
    expect(m.points).toBe(0);
    expect(m.streak).toEqual({ current: 0, longest: 0 });
  });

  it('should sum points and minutes and count study days', () => {
    const m = buildJourney({
      ...base,
      lessonsDone: 2,
      days: [
        day('2026-12-09', { lessons: 1, minutes: 7.4, points: 30 }),
        day('2026-12-10', { lessons: 1, reviews: 1, minutes: 9, points: 34 }),
        day('2026-12-08', { minutes: 3 }), // a record without a lesson or review is not a study day
      ],
    });
    expect(m).toMatchObject({ points: 64, studyDays: 2, level: 1, toNextLevel: 36 });
    expect(m.overview).toMatchObject({ lessons: 2, minutes: 19 });
    expect(m.streak).toEqual({ current: 2, longest: 2 });
    expect(m.isEmpty).toBe(false);
  });

  it('should split learned characters into mastered, to review and learning', () => {
    const m = buildJourney({
      ...base,
      items: [
        item('hira.a', 5, '2026-12-20T00:00:00Z'), // top box: mastered
        item('hira.i', 2, '2026-12-01T00:00:00Z'), // due: needs review
        item('hira.u', 2, '2026-12-20T00:00:00Z'), // scheduled: learning
        item('kata.a', 1, '2026-12-01T00:00:00Z'), // not Hiragana: ignored here
      ],
    });
    expect(m.kana).toMatchObject({ mastered: 1, review: 1, learning: 1, learned: 3 });
    expect(m.kana.percent.mastered).toBeCloseTo((1 / 46) * 100);
    expect(m.overview.hiragana).toBe(3);
  });

  it('should lay the month out Monday first and mark studied, today and future days', () => {
    const m = buildJourney({
      ...base,
      lessonsDone: 1,
      days: [day('2026-12-01', { lessons: 1 }), day('2026-12-10', { reviews: 1 })],
    });
    expect(m.month).toMatchObject({ year: 2026, month: 12, leadingBlanks: 1 }); // 1 Dec 2026 is a Tuesday
    expect(m.month.cells).toHaveLength(31);
    expect(m.month.cells[0]).toMatchObject({ day: 1, studied: true, today: false, future: false });
    expect(m.month.cells[9]).toMatchObject({ day: 10, studied: true, today: true });
    expect(m.month.cells[10]).toMatchObject({ day: 11, studied: false, future: true });
  });
});
