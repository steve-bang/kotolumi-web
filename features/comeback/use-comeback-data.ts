'use client';
import { useCallback } from 'react';
import { useAsync } from '@/lib/hooks/use-async';
import { getActiveDaysSince, listItems } from '@/lib/repo';
import type { ItemState } from '@/lib/srs/types';
import { shiftDay } from '@/lib/time/local-date';

/** How far back we look for the learner's last study day. */
export const COMEBACK_WINDOW_DAYS = 60;

export interface ComebackData {
  activeDays: string[];
  items: ItemState[];
  loadedAt: Date;
}

export function useComebackData(uid: string, today: string) {
  const load = useCallback(async (): Promise<ComebackData> => {
    const [activeDays, items] = await Promise.all([
      getActiveDaysSince(uid, shiftDay(today, -COMEBACK_WINDOW_DAYS)),
      listItems(uid),
    ]);
    return { activeDays, items, loadedAt: new Date() };
  }, [uid, today]);
  return useAsync(load);
}
