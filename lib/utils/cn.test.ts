import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cn, TOKEN_NAMES } from './cn';

describe('cn', () => {
  it('should keep a type role next to a text colour', () => {
    expect(cn('text-body text-foreground')).toBe('text-body text-foreground');
    expect(cn('text-overline', 'text-brand-foreground')).toBe(
      'text-overline text-brand-foreground',
    );
  });

  it('should let a later type role replace an earlier one', () => {
    expect(cn('text-body', 'text-h4')).toBe('text-h4');
    expect(cn('text-label', 'text-body-sm')).toBe('text-body-sm');
  });

  it('should treat the layout widths as widths', () => {
    expect(cn('max-w-reading', 'max-w-lesson')).toBe('max-w-lesson');
  });

  it('should know every type role the theme defines', () => {
    const css = readFileSync('design-system/tokens/typography.css', 'utf8');
    const defined = [...css.matchAll(/^ {2}--text-([a-z0-9]+(?:-[a-z0-9]+)*):/gm)].map((m) => m[1]);
    expect([...TOKEN_NAMES.text].sort()).toEqual(defined.sort());
  });
});
