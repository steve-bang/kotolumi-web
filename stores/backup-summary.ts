'use client';
import { useMemo, useState } from 'react';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import type { BackupData } from '@/lib/export/schema';
import { summarize, type BackupSummary } from '@/lib/export/summary';
import { toLocalDate } from '@/lib/time/local-date';
import { useStreakFreeze } from './habit';
import { useSessionStore } from './session.store';

/** The four headline numbers of some learner data, in the current learner's time zone. */
export function useBackupSummary(data: BackupData | null): BackupSummary | null {
  const session = useSessionStore();
  const timeZone = session.status === 'ready' ? session.profile.timeZone : 'UTC';
  const [today] = useState(() => toLocalDate(new Date(), timeZone));
  const topBox = useConfig(CONFIG.reviewLeitnerIntervalsDays).length;
  const freezePerWeek = useStreakFreeze();
  return useMemo(
    () => (data ? summarize(data, { topBox, freezePerWeek, today }) : null),
    [data, topBox, freezePerWeek, today],
  );
}
