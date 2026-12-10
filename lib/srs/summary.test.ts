import { describe, expect, it } from 'vitest';
import { createItem } from './leitner';
import { buildQueue, filterQueue, nextDueAt, summarize, type ReviewOptions } from './summary';

const now = new Date('2026-12-10T06:00:00Z'); // 13:00 in Vietnam
const o: ReviewOptions = { now, timeZone: 'Asia/Ho_Chi_Minh', hardLapses: 2, boxCount: 5 };
const mk = (code: string, due: string, over: Partial<ReturnType<typeof createItem>> = {}) => ({
  ...createItem(code, now, 0),
  dueAt: new Date(due),
  ...over,
});

const items = [
  mk('late', '2026-12-09T03:00:00Z'), // yesterday
  mk('today', '2026-12-10T01:00:00Z'),
  mk('hard', '2026-12-10T02:00:00Z', { lapses: 2 }),
  mk('hardLate', '2026-12-08T02:00:00Z', { lapses: 3 }),
  mk('later', '2026-12-12T00:00:00Z'),
  mk('known', '2027-01-20T00:00:00Z', { box: 5 }),
];

describe('buildQueue', () => {
  it('should list only due items, oldest first', () => {
    expect(buildQueue(items, o).map((e) => e.item.code)).toEqual([
      'hardLate',
      'late',
      'today',
      'hard',
    ]);
  });
  it('should tag overdue by the learner’s local day, with hard taking priority', () => {
    const tags = Object.fromEntries(buildQueue(items, o).map((e) => [e.item.code, e.tag]));
    expect(tags).toEqual({ hardLate: 'hard', late: 'overdue', today: 'due', hard: 'hard' });
  });
  it('should count whole overdue days in the learner’s time zone', () => {
    // 2026-12-09T20:00Z is already 03:00 on Dec 10 in Vietnam: due today, not overdue.
    const e = buildQueue([mk('x', '2026-12-09T20:00:00Z')], o)[0]!;
    expect(e).toMatchObject({ tag: 'due', overdueDays: 0 });
  });
});

describe('filterQueue / summarize', () => {
  it('should filter by tag', () => {
    const q = buildQueue(items, o);
    expect(filterQueue(q, 'all')).toHaveLength(4);
    expect(filterQueue(q, 'overdue').map((e) => e.item.code)).toEqual(['late']);
    expect(filterQueue(q, 'hard')).toHaveLength(2);
  });
  it('should summarise counters for the overview', () => {
    expect(summarize(items, o)).toEqual({ due: 4, overdue: 2, hard: 2, mastered: 1, total: 6 });
  });
  it('should respect a different hard threshold', () => {
    expect(summarize(items, { ...o, hardLapses: 3 }).hard).toBe(1);
  });
});

describe('nextDueAt', () => {
  it('should return the earliest future due time', () => {
    expect(nextDueAt(items, now)?.toISOString()).toBe('2026-12-12T00:00:00.000Z');
  });
  it('should be null when nothing is scheduled ahead', () => {
    expect(nextDueAt(items.slice(0, 4), now)).toBeNull();
  });
});
