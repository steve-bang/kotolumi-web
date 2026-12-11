import type {
  BackupData,
  BackupDay,
  BackupItem,
  BackupProgress,
  BackupRealLife,
  BackupSession,
} from './schema';

/** best = keep the stronger result; newest = keep the more recent one. */
export type MergeStrategy = 'best' | 'newest';

const ms = (iso: string | null | undefined) => (iso ? Date.parse(iso) : 0);

function pickProgress(a: BackupProgress, b: BackupProgress, s: MergeStrategy): BackupProgress {
  if (!a.completedAt || !b.completedAt) {
    // A finished lesson always beats one still in progress.
    if (a.completedAt || b.completedAt) return a.completedAt ? a : b;
    return a.stepIndex >= b.stepIndex ? a : b;
  }
  if (s === 'newest') return ms(a.completedAt) >= ms(b.completedAt) ? a : b;
  const score = (p: BackupProgress) => (p.total ? (p.correct ?? 0) / p.total : 0);
  return score(a) >= score(b) ? a : b;
}

function pickItem(a: BackupItem, b: BackupItem, s: MergeStrategy): BackupItem {
  const newer = ms(a.lastReviewAt) >= ms(b.lastReviewAt) ? a : b;
  if (s === 'newest') return newer;
  if (a.box !== b.box) return a.box > b.box ? a : b;
  return newer;
}

const newerSeen = (a: BackupRealLife, b: BackupRealLife) =>
  ms(a.lastSeenAt) >= ms(b.lastSeenAt) ? a : b;

function mergeDay(a: BackupDay, b: BackupDay): BackupDay {
  return {
    lessons: Math.max(a.lessons, b.lessons),
    reviews: Math.max(a.reviews, b.reviews),
    minutes: Math.max(a.minutes, b.minutes),
    points: Math.max(a.points, b.points),
  };
}

function mergeKeyed<T>(
  a: Record<string, T>,
  b: Record<string, T>,
  pick: (x: T, y: T) => T,
): Record<string, T> {
  const out: Record<string, T> = { ...a };
  for (const [key, value] of Object.entries(b)) {
    const mine = out[key];
    out[key] = mine === undefined ? value : pick(mine, value);
  }
  return out;
}

const sessionKey = (s: BackupSession) => `${s.finishedAt}|${s.kind}|${s.total}|${s.correct}`;

/**
 * Combines two learners' data without losing either side's progress. Settings and identity come
 * from `base` (the account being kept); `other` only fills blanks there. Pure.
 */
export function mergeData(
  base: BackupData,
  other: BackupData,
  strategy: MergeStrategy,
): BackupData {
  const sessions = new Map<string, BackupSession>();
  for (const s of [...base.sessions, ...other.sessions]) sessions.set(sessionKey(s), s);
  return {
    profile: {
      ...base.profile,
      displayName: base.profile.displayName || other.profile.displayName,
      onboardedAt: base.profile.onboardedAt ?? other.profile.onboardedAt,
    },
    progress: mergeKeyed(base.progress, other.progress, (x, y) => pickProgress(x, y, strategy)),
    items: mergeKeyed(base.items, other.items, (x, y) => pickItem(x, y, strategy)),
    days: mergeKeyed(base.days, other.days, mergeDay),
    realLife: mergeKeyed(base.realLife, other.realLife, newerSeen),
    sessions: [...sessions.values()].sort((x, y) => ms(x.finishedAt) - ms(y.finishedAt)),
  };
}
