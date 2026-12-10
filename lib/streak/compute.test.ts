import { describe, expect, it } from 'vitest';
import { computeStreak } from './compute';

describe('computeStreak', () => {
  it('should be zero without activity', () => {
    expect(computeStreak([], '2026-12-10', 1)).toEqual({ current: 0, longest: 0, atRisk: false });
  });
  it('should count consecutive days including today', () => {
    const r = computeStreak(['2026-12-08', '2026-12-09', '2026-12-10'], '2026-12-10', 1);
    expect(r.current).toBe(3);
    expect(r.atRisk).toBe(false);
  });
  it('should keep the streak alive (at risk) when today has no activity yet', () => {
    const r = computeStreak(['2026-12-08', '2026-12-09'], '2026-12-10', 1);
    expect(r.current).toBe(2);
    expect(r.atRisk).toBe(true);
  });
  it('should allow one missed day with a weekly freeze', () => {
    const r = computeStreak(['2026-12-07', '2026-12-09', '2026-12-10'], '2026-12-10', 1);
    expect(r.current).toBe(3);
  });
  it('should break when more days are missed than the freeze allows', () => {
    const r = computeStreak(['2026-12-05', '2026-12-10'], '2026-12-10', 1);
    expect(r.current).toBe(1);
  });
  it('should reset to zero when too long since the last active day', () => {
    const r = computeStreak(['2026-12-01', '2026-12-02'], '2026-12-10', 1);
    expect(r.current).toBe(0);
    expect(r.longest).toBe(2);
  });
  it('should not allow any gap when freeze is 0', () => {
    const r = computeStreak(['2026-12-08', '2026-12-10'], '2026-12-10', 0);
    expect(r.current).toBe(1);
  });
});
