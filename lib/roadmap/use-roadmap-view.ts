'use client';
import { useCallback } from 'react';
import { getRoadmap } from '@/lib/content/loader';
import type { Roadmap } from '@/lib/content/schema';
import { listProgress } from '@/lib/repo';
import { useAsync } from '@/lib/hooks/use-async';
import { buildRoadmapView, type RoadmapView } from './roadmap-view';

/** Roadmap content only (no sign-in data needed). */
export function useRoadmapContent() {
  const load = useCallback((): Promise<Roadmap> => getRoadmap(), []);
  return useAsync(load);
}

/** Roadmap content merged with the learner's progress. */
export function useRoadmapView(uid: string) {
  const load = useCallback(async (): Promise<RoadmapView> => {
    const [roadmap, progress] = await Promise.all([getRoadmap(), listProgress(uid)]);
    return buildRoadmapView(roadmap, progress);
  }, [uid]);
  return useAsync(load);
}
