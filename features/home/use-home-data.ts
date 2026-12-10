'use client';
import { useCallback } from 'react';
import { getRoadmap } from '@/lib/content/loader';
import { useAsync } from '@/lib/hooks/use-async';
import { getMinutesOn, listProgress } from '@/lib/repo';
import { buildRoadmapView, type RoadmapView } from '@/lib/roadmap/roadmap-view';

export interface HomeData {
  view: RoadmapView;
  minutesToday: number;
}

/** Roadmap + progress + today's minutes. Today's minutes are best effort (0 on failure). */
export function useHomeData(uid: string, today: string) {
  const load = useCallback(async (): Promise<HomeData> => {
    const [roadmap, progress, minutesToday] = await Promise.all([
      getRoadmap(),
      listProgress(uid),
      getMinutesOn(uid, today).catch(() => 0),
    ]);
    return { view: buildRoadmapView(roadmap, progress), minutesToday };
  }, [uid, today]);
  return useAsync(load);
}
