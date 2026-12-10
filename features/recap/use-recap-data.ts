'use client';
import { useCallback } from 'react';
import { getCharIndex } from '@/lib/content/loader';
import type { CharIndex } from '@/lib/content/schema';
import { useAsync } from '@/lib/hooks/use-async';
import {
  listDays,
  listItems,
  listSessionsBetween,
  type DayRecord,
  type SessionRecord,
} from '@/lib/repo';
import type { ItemState } from '@/lib/srs/types';
import { shiftDay, startOfLocalDay } from '@/lib/time/local-date';

export interface RecapData {
  days: DayRecord[];
  sessions: SessionRecord[];
  items: ItemState[];
  chars: CharIndex['chars'];
}

/** Everything the weekly recap needs for the week starting `weekStart` (a Monday). */
export function useRecapData(uid: string, weekStart: string, timeZone: string) {
  const load = useCallback(async (): Promise<RecapData> => {
    const from = startOfLocalDay(weekStart, timeZone);
    const to = startOfLocalDay(shiftDay(weekStart, 7), timeZone);
    const [days, sessions, items, index] = await Promise.all([
      listDays(uid),
      // Accuracy is a nicety: a failed read should not hide the rest of the recap.
      listSessionsBetween(uid, from, to).catch((): SessionRecord[] => []),
      listItems(uid),
      getCharIndex(),
    ]);
    return { days, sessions, items, chars: index.chars };
  }, [uid, weekStart, timeZone]);
  return useAsync(load);
}
