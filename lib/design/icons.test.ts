/**
 * Guards the Iconography System (docs/iconography-system.md): every icon goes through
 * `components/ui/icon.tsx`, so one function keeps one picture, size scale and line weight.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ICON_FILE = 'components/ui/icon.tsx';

const sources = (dirs: string[]) =>
  dirs.flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
      .map((f) => join(dir, f)),
  );

const filesMatching = (files: string[], pattern: RegExp) =>
  files.filter((f) => pattern.test(readFileSync(f, 'utf8')));

const screens = sources(['app', 'components', 'features']);

describe('icons', () => {
  it('should not draw SVG by hand in screens and components', () => {
    expect(filesMatching(screens, /<svg\b/)).toEqual([]);
  });

  it('should only import the icon library in the Icon component', () => {
    const all = [...screens, ...sources(['lib', 'stores'])];
    expect(filesMatching(all, /from 'lucide-react/)).toEqual([ICON_FILE]);
  });

  it('should not use text symbols as icons', () => {
    expect(filesMatching([...screens, ...sources(['lib/copy'])], /[✓✔✗✘‹›]/)).toEqual([]);
  });
});
