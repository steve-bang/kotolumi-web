/**
 * Text contrast of the token pairs the app uses, in both themes (WCAG AA, 4.5:1). Pairs that keep
 * the specified value although they fail are listed in KNOWN_BELOW_AA; docs/color-system.md §9.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (name: string) => readFileSync(`design-system/tokens/${name}.css`, 'utf8');

function declarations(css: string): [string, string][] {
  return [...css.matchAll(/^\s*(--[a-z0-9-]+):\s*([^;]+);/gm)].map((m) => [m[1]!, m[2]!.trim()]);
}

const light = new Map(['primitives', 'semantic', 'components'].flatMap((n) => declarations(read(n))));
const dark = new Map([...light, ...declarations(read('themes'))]);

function hex(tokens: Map<string, string>, name: string): string {
  const value = tokens.get(`--${name}`);
  if (!value) throw new Error(`Unknown token --${name}`);
  const ref = /^var\(--([a-z0-9-]+)\)$/.exec(value);
  return ref ? hex(tokens, ref[1]!) : value;
}

function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(tokens: Map<string, string>, text: string, background: string): number {
  const [hi, lo] = [luminance(hex(tokens, text)), luminance(hex(tokens, background))].sort(
    (a, b) => b - a,
  ) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** [text token, background token] */
const TEXT_PAIRS: [string, string][] = [
  ...['bg-canvas', 'bg-surface'].flatMap((bg): [string, string][] => [
    ['text-primary', bg],
    ['text-secondary', bg],
    ['text-tertiary', bg],
    ['text-brand', bg],
  ]),
  ['text-primary', 'bg-subtle'],
  ['text-secondary', 'bg-subtle'],
  ['text-brand', 'bg-brand-subtle'],
  ['text-brand', 'card-selected-bg'],
  ['button-primary-text', 'button-primary-bg'],
  ['button-primary-text', 'button-primary-hover'],
  ['button-danger-text', 'button-danger-bg'],
  ['status-success', 'status-success-bg'],
  ['status-error', 'status-error-bg'],
  ['status-warning', 'status-warning-bg'],
  ['status-info', 'status-info-bg'],
  ['text-inverse', 'status-success'],
  ['text-inverse', 'status-error'],
  ['nav-text', 'bg-surface'],
  ['nav-active-text', 'nav-active-bg'],
  ['badge-default-text', 'badge-default-bg'],
  ['badge-brand-text', 'badge-brand-bg'],
  ['achievement-text', 'achievement-bg'],
  ['text-inverse', 'lesson-current'],
  ['banner-text', 'banner-bg'],
  ['banner-muted', 'banner-bg'],
  ['sign-ink', 'sign-paper'],
  ['sign-ink-muted', 'sign-paper-menu'],
  ['sign-title', 'sign-paper-menu'],
];

const KNOWN_BELOW_AA: Record<'light' | 'dark', string[]> = {
  light: [],
  dark: [
    'button-primary-text on button-primary-bg',
    'button-primary-text on button-primary-hover',
    'button-danger-text on button-danger-bg',
    'status-error on status-error-bg',
    'status-info on status-info-bg',
  ],
};

describe.each([
  ['light', light],
  ['dark', dark],
] as const)('%s theme contrast', (theme, tokens) => {
  it('should reach 4.5:1 for every text pair except the recorded ones', () => {
    const failing = TEXT_PAIRS.filter(([fg, bg]) => contrast(tokens, fg, bg) < 4.5).map(
      ([fg, bg]) => `${fg} on ${bg}`,
    );
    expect(failing).toEqual(KNOWN_BELOW_AA[theme]);
  });
});
