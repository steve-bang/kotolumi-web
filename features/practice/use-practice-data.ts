'use client';
import { useCallback } from 'react';
import { getCharIndex } from '@/lib/content/loader';
import { REAL_LIFE_INDEX_GROUP, type CharIndex } from '@/lib/content/schema';
import { useAsync } from '@/lib/hooks/use-async';
import { listItems } from '@/lib/repo';
import type { ItemState } from '@/lib/srs/types';

export interface PracticeData {
  items: ItemState[];
  chars: CharIndex['chars'];
}

/** What the learner has learned (one item per character) and the character details. */
export function usePracticeData(uid: string) {
  const load = useCallback(async (): Promise<PracticeData> => {
    const [items, index] = await Promise.all([listItems(uid), getCharIndex()]);
    return { items, chars: index.chars };
  }, [uid]);
  return useAsync(load);
}

/** Codes of the learned characters we know how to show. */
export function learnedCodes(data: PracticeData): string[] {
  // Words (real-life signs, vocabulary) are reviewed, but practice drills are about kana only.
  return data.items
    .map((i) => i.code)
    .filter(
      (c) =>
        c in data.chars &&
        data.chars[c]!.group !== REAL_LIFE_INDEX_GROUP &&
        data.chars[c]!.kind === 'kana',
    );
}
