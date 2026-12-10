import { describe, expect, it } from 'vitest';
import { createItem, nextState } from './leitner';
import { selectDue } from './select-due';

const INTERVALS = [1, 3, 7, 14, 30];
const now = new Date('2026-12-10T00:00:00Z');

describe('leitner', () => {
  it('should schedule first review after the configured hours', () => {
    const i = createItem('hira.ka', now, 24);
    expect(i.dueAt.toISOString()).toBe('2026-12-11T00:00:00.000Z');
  });
  it('should move up one box and schedule by that box interval when correct', () => {
    const s = nextState(createItem('hira.ka', now, 24), true, now, INTERVALS);
    expect(s.box).toBe(2);
    expect(s.dueAt.toISOString()).toBe('2026-12-13T00:00:00.000Z');
    expect(s.reps).toBe(1);
  });
  it('should cap at the last box', () => {
    let s = createItem('hira.ka', now, 24);
    for (let k = 0; k < 10; k++) s = nextState(s, true, now, INTERVALS);
    expect(s.box).toBe(5);
  });
  it('should reset to box 1 and count a lapse when wrong', () => {
    let s = nextState(createItem('hira.ka', now, 24), true, now, INTERVALS);
    s = nextState(s, false, now, INTERVALS);
    expect(s.box).toBe(1);
    expect(s.lapses).toBe(1);
    expect(s.dueAt.toISOString()).toBe('2026-12-11T00:00:00.000Z');
  });
  it('should follow custom intervals from config', () => {
    const s = nextState(createItem('x', now, 24), true, now, [2, 5]);
    expect(s.dueAt.toISOString()).toBe('2026-12-15T00:00:00.000Z');
  });
});

describe('selectDue', () => {
  it('should return only due items, oldest first, limited', () => {
    const mk = (code: string, d: string) => ({ ...createItem(code, now, 0), dueAt: new Date(d) });
    const items = [
      mk('c', '2026-12-09T00:00:00Z'),
      mk('a', '2026-12-01T00:00:00Z'),
      mk('z', '2027-01-01T00:00:00Z'),
    ];
    expect(selectDue(items, now, 10).map((i) => i.code)).toEqual(['a', 'c']);
    expect(selectDue(items, now, 1).map((i) => i.code)).toEqual(['a']);
  });
});
