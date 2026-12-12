/**
 * Guards the Design Foundation (docs/design-foundation.md): type, spacing, radius and elevation.
 * The default Tailwind scales are switched off, and Tailwind silently ignores a class that no
 * longer exists, so a stray `text-sm` or `rounded-4xl` would only show up on screen.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const sources = ['app', 'components', 'features', 'lib'].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.ts$/.test(f))
    .map((f) => join(dir, f)),
);

/** Outside the token pipeline: this screen may render without the stylesheet. */
const UNSTYLED = ['app/global-error.tsx'];

const SPACING_STEPS = new Set(
  ['0', 'px', '0.5', '1', '2', '3', '4', '5', '6', '8', '10', '12', '16', '20', '24', 'auto'],
);

/** Values that are a component's own geometry, not rhythm between things. */
const ALLOWED: Record<string, string[]> = {
  // Knob inset of the 52×30 switch.
  'components/ui/switch.tsx': ['p-[3px]'],
  // Room for the phone's home indicator.
  'components/layout/bottom-nav.tsx': ['pb-[env(safe-area-inset-bottom,0px)]'],
  'features/lesson/components/lesson-footer.tsx': [
    'pb-[calc(12px+env(safe-area-inset-bottom,0px))]',
  ],
  // Signs and menus copy real objects: letter spacing and the painted frame.
  'features/real-life/components/boards.tsx': [
    'tracking-[0.04em]',
    'tracking-[0.2em]',
    'shadow-[inset_0_0_0_4px_var(--sign-frame)]',
  ],
};

const CLASS = (body: string) => new RegExp(`(?<![\\w-])(?:${body})(?![\\w-])`, 'g');

const RULES: Record<string, RegExp> = {
  'font size outside the type roles': CLASS(
    'text-(?:xs|sm|base|lg|xl|[2-9]xl)|text-\\[(?:\\d|clamp)[^\\]]*\\]',
  ),
  'ad-hoc line height or letter spacing': CLASS('(?:leading|tracking)-(?:\\[[^\\]]*\\]|[a-z0-9.]+)'),
  'font weight outside 400–700': CLASS('font-(?:thin|extralight|light|extrabold|black)'),
  'radius outside the scale': CLASS(
    'rounded(?:-[trblse]{1,2})?-(?:\\[[^\\]]*\\]|4xl)|rounded(?:-[trblse])?(?=[\\s\'"`])',
  ),
  'shadow outside the elevation levels': CLASS('shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl|\\[[^\\]]*\\]))'),
  'container width outside the layout tokens': CLASS(
    'max-w-\\[(?:3[7-9]\\d|[4-9]\\d\\d|\\d{4,})px\\]',
  ),
};

const SPACING = /(?<![\w-])-?(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y)-(\[[^\]]*\]|px|auto|\d+(?:\.\d+)?)(?![\w.-])/g;

/** Class names live in string literals; comments and code must not match. */
const literals = (source: string) =>
  [...source.matchAll(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g)].map((m) => m[0]);

export function violations(source: string, allowed: string[] = []): string[] {
  return literals(source).flatMap((s) => {
    const found = Object.entries(RULES).flatMap(([rule, pattern]) =>
      [...s.matchAll(pattern)].map((m) => ({ rule, name: m[0] })),
    );
    for (const m of s.matchAll(SPACING)) {
      const [name, kind, step] = [m[0], m[1]!, m[2]!];
      // Pills and badges take 10px sideways (specification §3.3).
      const badge = kind === 'px' && step === '2.5' && s.includes('rounded-full');
      if (!SPACING_STEPS.has(step) && !badge) found.push({ rule: 'spacing outside the scale', name });
    }
    return found.filter((v) => !allowed.includes(v.name)).map((v) => `${v.rule}: ${v.name}`);
  });
}

describe('design foundation', () => {
  it('should report each kind of stray value', () => {
    const bad = `'text-sm md:text-[15px] leading-7 font-light rounded-[14px] shadow-lg max-w-[560px] gap-2.5 mt-[3px]'`;
    expect(violations(bad)).toHaveLength(9);
    expect(violations(`'text-body text-foreground rounded-t-2xl shadow-1 gap-4 max-w-[320px]'`)).toEqual(
      [],
    );
    expect(violations(`'rounded-full px-2.5 py-1'`)).toEqual([]);
  });

  it('should keep screens and components on the scales', () => {
    const found = sources
      .filter((f) => !UNSTYLED.includes(f))
      .flatMap((f) => violations(readFileSync(f, 'utf8'), ALLOWED[f]).map((v) => `${f}: ${v}`));
    expect(found).toEqual([]);
  });
});
