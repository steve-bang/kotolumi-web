'use client';
import { useCallback } from 'react';
import { getRoadmap } from '@/lib/content/loader';
import { useAsync } from '@/lib/hooks/use-async';
import { listDays, listItems, listProgress, type DayRecord } from '@/lib/repo';
import type { ItemState } from '@/lib/srs/types';

export interface JourneyData {
  days: DayRecord[];
  items: ItemState[];
  lessonsDone: number;
  /** Lessons planned for the Hiragana phase (the first phase). */
  phase1Lessons: number;
  loadedAt: Date;
}

export function useJourneyData(uid: string) {
  const load = useCallback(async (): Promise<JourneyData> => {
    const [days, items, progress, roadmap] = await Promise.all([
      listDays(uid),
      listItems(uid),
      listProgress(uid),
      getRoadmap(),
    ]);
    return {
      days,
      items,
      lessonsDone: [...progress.values()].filter((p) => p.completedAt).length,
      phase1Lessons: roadmap.phases[0]?.plannedLessons ?? 0,
      loadedAt: new Date(),
    };
  }, [uid]);
  return useAsync(load);
}
