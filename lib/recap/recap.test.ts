import { describe, expect, it } from 'vitest';
import type { DayRecord } from '@/lib/repo';
import type { ItemState } from '@/lib/srs/types';
import { buildRecap, recapWeekStart } from './model';

const day = (d: string, o: Partial<DayRecord> = {}): DayRecord => ({
  day: d,
  lessons: 0,
  reviews: 0,
  minutes: 0,
  points: 0,
  ...o,
});
const item = (code: string, box: number, lapses: number): ItemState => ({
  code,
  algo: 'leitner',
  box,
  dueAt: new Date('2026-12-20T00:00:00Z'),
  lastReviewAt: null,
  reps: 0,
  lapses,
});

describe('recapWeekStart', () => {
  it('should be the Monday of the previous week', () => {
    expect(recapWeekStart('2026-12-10')).toBe('2026-11-30'); // Thursday → week of 30 Nov
    expect(recapWeekStart('2026-12-07')).toBe('2026-11-30'); // Monday
    expect(recapWeekStart('2026-12-13')).toBe('2026-11-30'); // Sunday
  });
});

describe('buildRecap', () => {
  const base = { sessions: [], items: [], weekStart: '2026-11-30', boxCount: 5, attentionCount: 2 };

  it('should be empty for a week without study', () => {
    const r = buildRecap({ ...base, days: [day('2026-12-08', { lessons: 1 })] }); // next week
    expect(r.hasActivity).toBe(false);
    expect(r.activeDays).toBe(0);
    expect(r.accuracyPercent).toBeNull();
    expect(r.weekEnd).toBe('2026-12-06');
  });

  it('should total the week and lay out Monday-first bars', () => {
    const r = buildRecap({
      ...base,
      days: [
        day('2026-11-29', { lessons: 1, minutes: 99, points: 99 }), // before the week
        day('2026-11-30', { lessons: 1, minutes: 20, points: 30 }),
        day('2026-12-02', { reviews: 1, minutes: 12, points: 10 }),
        day('2026-12-03', { minutes: 5 }), // time but no lesson or review: not a study day
        day('2026-12-06', { lessons: 2, minutes: 40, points: 60 }),
      ],
    });
    expect(r).toMatchObject({
      activeDays: 3,
      minutes: 77,
      lessons: 3,
      points: 100,
      hasActivity: true,
    });
    expect(r.bars.map((b) => b.studied)).toEqual([true, false, true, false, false, false, true]);
    expect(r.bars[0]).toMatchObject({ day: '2026-11-30', minutes: 20 });
  });

  it('should compute accuracy across runs', () => {
    const r = buildRecap({
      ...base,
      days: [day('2026-11-30', { lessons: 1 })],
      sessions: [
        { kind: 'practice', total: 10, correct: 8 },
        { kind: 'review', total: 10, correct: 10 },
      ],
    });
    expect(r.accuracyPercent).toBe(90);
  });

  it('should point out mastered characters and the most missed ones', () => {
    const r = buildRecap({
      ...base,
      days: [],
      items: [item('a', 5, 0), item('b', 2, 1), item('c', 1, 4), item('d', 1, 2), item('e', 1, 0)],
    });
    expect(r.masteredCodes).toEqual(['a']);
    expect(r.attentionCodes).toEqual(['c', 'd']);
  });
});
