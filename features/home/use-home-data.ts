'use client';
import { useCallback } from 'react';
import { getRoadmap } from '@/lib/content/loader';
import { useAsync } from '@/lib/hooks/use-async';
import { getActiveDaysSince, getMinutesOn, listItems, listProgress } from '@/lib/repo';
import { shiftDay } from '@/lib/time/local-date';
import type { ItemState } from '@/lib/srs/types';
import { buildRoadmapView, type RoadmapView } from '@/lib/roadmap/roadmap-view';

const ACTIVE_WINDOW_DAYS = 60;

export interface HomeData {
  view: RoadmapView;
  minutesToday: number;
  items: ItemState[];
  /** Study days of the last two months, oldest first (best effort). */
  activeDays: string[];
  loadedAt: Date;
}

/** Roadmap, progress, items and today's minutes. The last two are best effort (empty on failure). */
export function useHomeData(uid: string, today: string) {
  const load = useCallback(async (): Promise<HomeData> => {
    const [roadmap, progress, minutesToday, items, activeDays] = await Promise.all([
      getRoadmap(),
      listProgress(uid),
      getMinutesOn(uid, today).catch(() => 0),
      listItems(uid).catch((): ItemState[] => []),
      getActiveDaysSince(uid, shiftDay(today, -ACTIVE_WINDOW_DAYS)).catch((): string[] => []),
    ]);
    return {
      view: buildRoadmapView(roadmap, progress),
      minutesToday,
      items,
      activeDays,
      loadedAt: new Date(),
    };
  }, [uid, today]);
  return useAsync(load);
}
