import { describe, expect, it } from 'vitest';
import { isMilestone, levelFor, levelUpBetween, pointsForLevel, titleIndexFor } from './levels';

const curve = { base: 100, step: 20 };
const STARTS = [1, 5, 10, 15, 20];

describe('pointsForLevel', () => {
  it('should follow the approved curve', () => {
    const got = [1, 2, 3, 4, 5, 6, 10, 11, 15, 20, 21].map((l) => pointsForLevel(l, curve));
    expect(got).toEqual([0, 100, 220, 360, 520, 700, 1620, 1900, 3220, 5320, 5800]);
  });
});

describe('levelFor', () => {
  it('should start at level 1 with the first level costing base points', () => {
    expect(levelFor(0, curve)).toEqual({ level: 1, toNext: 100, span: 100, into: 0 });
  });
  it('should step up exactly at each threshold, not one point before', () => {
    expect(levelFor(99, curve)).toMatchObject({ level: 1, toNext: 1 });
    expect(levelFor(100, curve)).toEqual({ level: 2, toNext: 120, span: 120, into: 0 });
    expect(levelFor(219, curve).level).toBe(2);
    expect(levelFor(220, curve).level).toBe(3);
    expect(levelFor(5320, curve)).toMatchObject({ level: 20, span: 480 });
  });
  it('should report progress inside the level', () => {
    expect(levelFor(380, curve)).toEqual({ level: 4, toNext: 160 - 20, span: 160, into: 20 });
  });
  it('should equal the old fixed steps when step is 0', () => {
    const flat = { base: 100, step: 0 };
    expect(levelFor(240, flat)).toMatchObject({ level: 3, toNext: 60 });
    expect(levelFor(300, flat)).toMatchObject({ level: 4, toNext: 100 });
  });
  it('should survive nonsense', () => {
    expect(levelFor(-5, curve).level).toBe(1);
    expect(levelFor(Number.NaN, curve).level).toBe(1);
    expect(levelFor(50, { base: 0, step: -3 }).toNext).toBeGreaterThan(0);
  });
});

describe('levelUpBetween', () => {
  it('should be null while the level stays the same', () => {
    expect(levelUpBetween(10, 99, curve)).toBeNull();
  });
  it('should report one level crossed', () => {
    expect(levelUpBetween(90, 120, curve)).toEqual({ from: 1, to: 2 });
  });
  it('should report only the highest level when several are crossed', () => {
    expect(levelUpBetween(90, 400, curve)).toEqual({ from: 1, to: 4 });
  });
});

describe('titles', () => {
  it('should pick the title by level range', () => {
    const got = [1, 4, 5, 9, 10, 14, 15, 19, 20, 60].map((l) => titleIndexFor(l, STARTS));
    expect(got).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });
  it('should mark only the first level of a new title as a milestone', () => {
    expect([1, 2, 5, 6, 10, 15, 20, 21].filter((l) => isMilestone(l, STARTS))).toEqual([
      5, 10, 15, 20,
    ]);
  });
});
