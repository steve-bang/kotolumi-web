/**
 * Guards the Motion System (docs/motion-system.md). Tailwind silently ignores an `animate-*` class
 * that does not exist, and a number typed into a class would drift from the tokens.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const MOTION_FILE = 'design-system/tokens/motion.css';

const files = (dirs: string[], pattern: RegExp) =>
  dirs.flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((f) => pattern.test(f))
      .map((f) => join(dir, f)),
  );

const read = (path: string) => readFileSync(path, 'utf8');
const screens = files(['app', 'components', 'features'], /\.tsx?$/);
const motion = read(MOTION_FILE);

const matches = (pattern: RegExp) =>
  screens.flatMap((f) => [...read(f).matchAll(pattern)].map((m) => `${f}: ${m[0]}`));

describe('motion tokens', () => {
  it('should take durations, delays and easing from the tokens', () => {
    expect(matches(/(?<![\w-])(?:duration|delay)-(?:\d+|\[[^\]]*\]|\((?!--motion-)[^)]*\))/g)).toEqual(
      [],
    );
    expect(matches(/(?<![\w-])ease-\[[^\]]*\]/g)).toEqual([]);
  });

  it('should only use animations that the motion file declares', () => {
    const declared = new Set([...motion.matchAll(/--animate-([a-z-]+):/g)].map((m) => m[1]));
    const unknown = screens.flatMap((f) =>
      [...read(f).matchAll(/(?<![\w-])animate-([a-z][a-z-]*)/g)]
        .filter((m) => !declared.has(m[1]!))
        .map((m) => `${f}: ${m[0]}`),
    );
    expect(unknown).toEqual([]);
  });

  it('should define every motion variable that is used', () => {
    const defined = new Set([...motion.matchAll(/(--motion-[a-z-]+):/g)].map((m) => m[1]));
    const used = [...screens.map(read), motion].flatMap((s) =>
      [...s.matchAll(/\((--motion-[a-z-]+)\)/g)].map((m) => m[1]!),
    );
    expect(used.filter((name) => !defined.has(name))).toEqual([]);
  });

  it('should keep keyframes in the motion file', () => {
    const others = files(['app', 'design-system'], /\.css$/).filter((f) => f !== MOTION_FILE);
    expect(others.filter((f) => read(f).includes('@keyframes'))).toEqual([]);
  });
});
