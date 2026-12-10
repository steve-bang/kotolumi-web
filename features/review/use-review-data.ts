'use client';
import { useCallback } from 'react';
import { getCharIndex } from '@/lib/content/loader';
import type { CharIndex } from '@/lib/content/schema';
import { useAsync } from '@/lib/hooks/use-async';
import { listItems } from '@/lib/repo';
import type { ItemState } from '@/lib/srs/types';

export interface ReviewData {
  items: ItemState[];
  chars: CharIndex['chars'];
  /** When the data was read: "due" is judged against this moment. */
  loadedAt: Date;
}

export function useReviewData(uid: string) {
  const load = useCallback(async (): Promise<ReviewData> => {
    const [items, index] = await Promise.all([listItems(uid), getCharIndex()]);
    return { items, chars: index.chars, loadedAt: new Date() };
  }, [uid]);
  return useAsync(load);
}
