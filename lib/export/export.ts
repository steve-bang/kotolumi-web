import { checksumOf } from './checksum';
import {
  BACKUP_APP_ID,
  BACKUP_SCHEMA_VERSION,
  backupDataSchema,
  type BackupData,
  type BackupFile,
} from './schema';

/** Wraps learner data in a versioned, checksummed file. Throws if the data is malformed. */
export async function createBackup(data: BackupData, now: Date): Promise<BackupFile> {
  const valid = backupDataSchema.parse(data);
  return {
    app: BACKUP_APP_ID,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    checksum: await checksumOf(valid),
    data: valid,
  };
}

export function serializeBackup(file: BackupFile): string {
  return JSON.stringify(file, null, 2);
}

/** kotolumi-2026-12-10.json */
export function backupFileName(day: string): string {
  return `${BACKUP_APP_ID}-${day}.json`;
}
