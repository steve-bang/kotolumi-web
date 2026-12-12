import { describe, expect, it } from 'vitest';
import { glyphSize } from './glyph-size';

describe('glyphSize', () => {
  it('should keep one or two characters at full size', () => {
    expect(glyphSize('か', 'tile')).toBe('text-glyph-tile-1');
    expect(glyphSize('きゃ', 'tile')).toBe('text-glyph-tile-1');
  });

  it('should shrink as a word gets longer so it never overflows', () => {
    const sizes = [
      'あい',
      'さんにん',
      'ごちそうさま',
      'いただきます',
      'よろしくおねがいします',
    ].map((w) => glyphSize(w, 'hero'));
    expect(new Set(sizes).size).toBe(4);
  });
});
