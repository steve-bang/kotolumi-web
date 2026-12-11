'use client';
import { useCallback } from 'react';
import { getRealLifeGroup, getRealLifeGroups, getRoadmap } from '@/lib/content/loader';
import type { RealLifeGroup, Roadmap } from '@/lib/content/schema';
import { useAsync } from '@/lib/hooks/use-async';
import { listFinishedSituations, listProgress } from '@/lib/repo';

export interface RealLifeData {
  groups: RealLifeGroup[];
  /** Codes of the finished situations. */
  finished: Set<string>;
  roadmap: Roadmap;
  /** Roadmap lessons the learner has completed (they open the station group). */
  completedLessons: Set<string>;
}

async function load(uid: string, groups: Promise<RealLifeGroup[]>): Promise<RealLifeData> {
  const [g, finished, roadmap, progress] = await Promise.all([
    groups,
    listFinishedSituations(uid),
    getRoadmap(),
    listProgress(uid),
  ]);
  const completedLessons = new Set(
    [...progress].filter(([, p]) => p.completedAt).map(([code]) => code),
  );
  return { groups: g, finished, roadmap, completedLessons };
}

/** Every group (the hub, which shows progress and locks). */
export function useRealLifeHub(uid: string) {
  return useAsync(useCallback(() => load(uid, getRealLifeGroups()), [uid]));
}

/** One group, for a situation screen. */
export function useRealLifeGroup(uid: string, groupCode: string) {
  return useAsync(
    useCallback(
      () =>
        load(
          uid,
          getRealLifeGroup(groupCode).then((g) => [g]),
        ),
      [uid, groupCode],
    ),
  );
}
