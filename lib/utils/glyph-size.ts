/** Sizes for Japanese text that may be one character or a whole word, so a word never overflows. */
const SIZES = {
  hero: [
    'text-[96px] md:text-[120px]',
    'text-[64px] md:text-[80px]',
    'text-[48px] md:text-[60px]',
    'text-[36px] md:text-[44px]',
    'text-[26px] md:text-[36px]',
  ],
  tile: ['text-5xl', 'text-3xl', 'text-2xl', 'text-xl', 'text-lg'],
  card: [
    'text-[112px] md:text-[96px]',
    'text-[72px] md:text-[64px]',
    'text-[52px] md:text-[48px]',
    'text-[38px] md:text-[34px]',
    'text-[28px] md:text-[28px]',
  ],
} as const;

export function glyphSize(text: string, kind: keyof typeof SIZES): string {
  const n = [...text].length;
  const i = n <= 2 ? 0 : n <= 4 ? 1 : n <= 6 ? 2 : n <= 9 ? 3 : 4;
  return SIZES[kind][i];
}
