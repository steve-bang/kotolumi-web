import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * The names of the design tokens. tailwind-merge only knows Tailwind's defaults: without these it
 * reads `text-body` as a colour and drops it next to `text-foreground`.
 */
export const TOKEN_NAMES = {
  text: [
    'display',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'body-lg',
    'body',
    'body-sm',
    'caption',
    'label',
    'overline',
    ...['hero', 'card', 'tile'].flatMap((k) => [1, 2, 3, 4, 5].map((n) => `glyph-${k}-${n}`)),
    'glyph-chip',
    'glyph-focus',
    'glyph-sign',
    'glyph-sign-sm',
  ],
  container: ['form', 'reading', 'lesson', 'dashboard'],
};

const merge = extendTailwindMerge({ extend: { theme: TOKEN_NAMES } });

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
