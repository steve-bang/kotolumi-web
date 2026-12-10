import { backupDataSchema, type BackupData } from './schema';

const KEY = 'kotolumi.pending-merge';

/**
 * The guest's progress, kept while the learner decides how to combine it with the account they
 * just signed in to. sessionStorage survives a reload of the same tab but not a new visit.
 */
export function savePendingMerge(data: BackupData): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable or full: the in-memory copy below still serves this page view */
  }
  memory = data;
}

let memory: BackupData | null = null;

export function readPendingMerge(): BackupData | null {
  if (memory) return memory;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = backupDataSchema.safeParse(JSON.parse(raw));
    memory = parsed.success ? parsed.data : null;
    return memory;
  } catch {
    return null;
  }
}

export function clearPendingMerge(): void {
  memory = null;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
