export interface LevelInfo {
  level: number;
  /** Points still needed to reach the next level. */
  toNext: number;
}

/** Level 1 starts at 0 points; every `perLevel` points is one level up. */
export function levelFor(points: number, perLevel: number): LevelInfo {
  const step = Math.max(1, perLevel);
  const safe = Math.max(0, Math.floor(points));
  return { level: Math.floor(safe / step) + 1, toNext: step - (safe % step) };
}
