'use client';
import { useCallback } from 'react';
import { getRoadmap } from '@/lib/content/loader';
import { useAsync } from '@/lib/hooks/use-async';
import { getMinutesOn, listItems, listProgress } from '@/lib/repo';
import type { ItemState } from '@/lib/srs/types';
import { buildRoadmapView, type RoadmapView } from '@/lib/roadmap/roadmap-view';

export interface HomeData {
  view: RoadmapView;
  minutesToday: number;
  items: ItemState[];
  loadedAt: Date;
}

/** Roadmap, progress, items and today's minutes. The last two are best effort (empty on failure). */
export function useHomeData(uid: string, today: string) {
  const load = useCallback(async (): Promise<HomeData> => {
    const [roadmap, progress, minutesToday, items] = await Promise.all([
      getRoadmap(),
      listProgress(uid),
      getMinutesOn(uid, today).catch(() => 0),
      listItems(uid).catch((): ItemState[] => []),
    ]);
    return {
      view: buildRoadmapView(roadmap, progress),
      minutesToday,
      items,
      loadedAt: new Date(),
    };
  }, [uid, today]);
  return useAsync(load);
}
