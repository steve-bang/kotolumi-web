/** How levels grow: going from level n to n+1 costs `base + step × (n − 1)` points. */
export interface LevelCurve {
  base: number;
  step: number;
}

export interface LevelInfo {
  level: number;
  /** Points still needed to reach the next level. */
  toNext: number;
  /** What the current level costs in total (the span of its progress bar). */
  span: number;
  /** Points already earned inside the current level. */
  into: number;
}

function clean(curve: LevelCurve) {
  return { base: Math.max(1, curve.base), step: Math.max(0, curve.step) };
}

/** Total points needed to reach `level` (level 1 starts at 0). */
export function pointsForLevel(level: number, curve: LevelCurve): number {
  const { base, step } = clean(curve);
  const n = Math.max(1, Math.floor(level)) - 1;
  return base * n + (step / 2) * n * (n - 1);
}

/** The level a point total reaches, and how far through it is. Pure: no clock, no config reads. */
export function levelFor(points: number, curve: LevelCurve): LevelInfo {
  const { base, step } = clean(curve);
  const safe = Math.max(0, Math.floor(points));
  let level = 1;
  let floor = 0;
  let span = base;
  while (safe >= floor + span) {
    floor += span;
    level += 1;
    span = base + step * (level - 1);
  }
  return { level, toNext: floor + span - safe, span, into: safe - floor };
}

export interface LevelUp {
  from: number;
  /** Highest level reached; several levels crossed at once still count as one celebration. */
  to: number;
}

/** The level-up caused by going from `before` to `after` points, or null when the level is the same. */
export function levelUpBetween(before: number, after: number, curve: LevelCurve): LevelUp | null {
  const from = levelFor(before, curve).level;
  const to = levelFor(after, curve).level;
  return to > from ? { from, to } : null;
}

/**
 * Index (0-based) of the title a level belongs to. `starts` lists the first level of each title,
 * ascending, such as [1, 5, 10, 15, 20].
 */
export function titleIndexFor(level: number, starts: readonly number[]): number {
  let index = 0;
  starts.forEach((start, i) => {
    if (level >= start) index = i;
  });
  return index;
}

/** True when `level` is the first level of a title other than the very first one. */
export function isMilestone(level: number, starts: readonly number[]): boolean {
  return starts.slice(1).includes(level);
}
