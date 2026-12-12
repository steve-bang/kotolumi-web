/**
 * Guards the Color System (docs/color-system.md). Tailwind silently ignores a class whose colour
 * does not exist, so a wrong name shows up only on screen. These checks make it fail here instead.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const TOKENS = 'design-system/tokens';

// These run where the stylesheet may be missing (global-error) or outside CSS altogether.
const LITERAL_COLOR_FILES = ['app/global-error.tsx', 'app/manifest.ts', 'app/layout.tsx'];

const sources = ['app', 'components', 'features'].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => join(dir, f)),
);

const read = (path: string) => readFileSync(path, 'utf8');
const css = ['primitives', 'semantic', 'components', 'themes', 'index']
  .map((name) => read(`${TOKENS}/${name}.css`))
  .join('\n');

const colorNames = new Set(
  [...read(`${TOKENS}/index.css`).matchAll(/--color-([a-z0-9-]+):/g)].map((m) => m[1]!),
);

/** `bg-x`, `hover:border-x/30`, ... where x is meant to be a colour. */
const COLOR_CLASS =
  /(?<![\w-])(?:bg|text|border(?:-[trblxy])?|outline|ring|fill|stroke|decoration|accent|from|via|to)-([a-z][a-z0-9-]*)/g;

/** Utilities that share a prefix with colour classes but are not colours. */
const NOT_A_COLOR =
  /^(display|h[1-5]|body(-lg|-sm)?|caption|label|overline|glyph-[a-z0-9-]+|transparent|current|inherit|none|left|center|right|xs|sm|base|lg|[2-9]?xl|dashed|solid|dotted|t|r|b|l|x|y|[trblxy]-\d+|\d+|offset-(\d+)?|box|collapse|wrap|nowrap|balance|pretty|top|bottom|contain|cover|clip|ellipsis)$/;

function classStrings(source: string): string[] {
  return [...source.matchAll(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g)]
    .map((m) => m[0].slice(1, -1))
    // `transition-[border-color,…]` names CSS properties, not colours.
    .map((s) => s.replace(/transition-\[[^\]]*\]/g, ''))
    .filter((s) => /(^|[\s:])(bg|text|border|outline|fill|stroke)-/.test(s));
}

describe('color tokens', () => {
  it('should define every custom property a token refers to', () => {
    const defined = new Set([...css.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1]));
    const missing = [...css.matchAll(/var\((--[a-z0-9-]+)\)/g)]
      .map((m) => m[1])
      .filter((name) => !defined.has(name));
    expect(missing).toEqual([]);
  });

  it('should keep literal colours in the primitive palette and the overlay tokens', () => {
    const literals = ['components', 'index'].flatMap((name) =>
      [...read(`${TOKENS}/${name}.css`).matchAll(/#[0-9a-f]{3,8}\b|rgba?\(/gi)].map(
        (m) => `${name}: ${m[0]}`,
      ),
    );
    expect(literals).toEqual([]);
  });

  it('should only let the theme file write literals for the overlays', () => {
    const lines = read(`${TOKENS}/themes.css`)
      .split('\n')
      .filter((l) => /#[0-9a-f]{3,8}\b|rgba?\(/i.test(l) && !l.includes('--overlay-'));
    expect(lines).toEqual([]);
  });

  it('should not write colour values in screens and components', () => {
    const found = sources
      .filter((f) => !LITERAL_COLOR_FILES.includes(f))
      .flatMap((f) =>
        [...read(f).matchAll(/(?<!&)#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|\brgba?\(/gi)].map(
          (m) => `${f}: ${m[0]}`,
        ),
      );
    expect(found).toEqual([]);
  });

  it('should only use colour classes that the token theme defines', () => {
    const unknown = sources.flatMap((f) =>
      classStrings(read(f)).flatMap((s) =>
        [...s.matchAll(COLOR_CLASS)]
          .map((m) => m[1]!)
          .filter((name) => !colorNames.has(name) && !NOT_A_COLOR.test(name))
          .map((name) => `${f}: ${name}`),
      ),
    );
    expect([...new Set(unknown)]).toEqual([]);
  });
});
