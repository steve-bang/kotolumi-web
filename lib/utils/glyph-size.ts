/** Sizes for Japanese text that may be one character or a whole word, so a word never overflows. */
const SIZES = {
  hero: [
    'text-glyph-hero-1',
    'text-glyph-hero-2',
    'text-glyph-hero-3',
    'text-glyph-hero-4',
    'text-glyph-hero-5',
  ],
  tile: [
    'text-glyph-tile-1',
    'text-glyph-tile-2',
    'text-glyph-tile-3',
    'text-glyph-tile-4',
    'text-glyph-tile-5',
  ],
  card: [
    'text-glyph-card-1',
    'text-glyph-card-2',
    'text-glyph-card-3',
    'text-glyph-card-4',
    'text-glyph-card-5',
  ],
} as const;

export function glyphSize(text: string, kind: keyof typeof SIZES): string {
  const n = [...text].length;
  const i = n <= 2 ? 0 : n <= 4 ? 1 : n <= 6 ? 2 : n <= 9 ? 3 : 4;
  return SIZES[kind][i];
}
