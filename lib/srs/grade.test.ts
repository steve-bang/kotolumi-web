import { describe, expect, it } from 'vitest';
import { applyGrade, boxAfter, intervalDaysAfter } from './grade';
import { createItem } from './leitner';

const INTERVALS = [1, 3, 7, 14, 30];
const now = new Date('2026-12-10T08:00:00Z');
const item = (box: number) => ({ ...createItem('hira.ka', now, 24), box });

describe('interval previews (the numbers on the buttons)', () => {
  it('should match the design for a fresh item: today / 1 / 3 / 7 days', () => {
    const days = (['again', 'hard', 'good', 'easy'] as const).map((g) =>
      intervalDaysAfter(item(1), g, INTERVALS),
    );
    expect(days).toEqual([0, 1, 3, 7]);
  });
  it('should follow custom intervals', () => {
    expect(intervalDaysAfter(item(1), 'good', [2, 5, 9])).toBe(5);
  });
});

describe('boxAfter', () => {
  it('should keep, raise by one, raise by two, or reset', () => {
    expect([
      boxAfter(3, 'hard', 5),
      boxAfter(3, 'good', 5),
      boxAfter(3, 'easy', 5),
      boxAfter(3, 'again', 5),
    ]).toEqual([3, 4, 5, 1]);
  });
  it('should never exceed the last box', () => {
    expect(boxAfter(5, 'easy', 5)).toBe(5);
    expect(boxAfter(4, 'easy', 5)).toBe(5);
  });
});

describe('applyGrade', () => {
  it('should schedule `again` for now and count a lapse', () => {
    const s = applyGrade(item(3), 'again', now, INTERVALS);
    expect(s).toMatchObject({ box: 1, lapses: 1, reps: 1 });
    expect(s.dueAt.getTime()).toBe(now.getTime());
    expect(s.lastReviewAt).toEqual(now);
  });
  it('should schedule a good answer by the new box interval without lapses', () => {
    const s = applyGrade(item(1), 'good', now, INTERVALS);
    expect(s.box).toBe(2);
    expect(s.dueAt.toISOString()).toBe('2026-12-13T08:00:00.000Z');
    expect(s.lapses).toBe(0);
  });
  it('should not mutate the input', () => {
    const before = item(2);
    applyGrade(before, 'easy', now, INTERVALS);
    expect(before.box).toBe(2);
  });
});
