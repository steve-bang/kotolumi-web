import { checksumOf } from './checksum';
import {
  BACKUP_APP_ID,
  BACKUP_SCHEMA_VERSION,
  backupDataSchema,
  backupFileSchema,
  MAX_BACKUP_BYTES,
  type BackupFile,
} from './schema';

export type BackupRejection =
  'TOO_LARGE' | 'NOT_JSON' | 'NOT_BACKUP' | 'NEWER_VERSION' | 'TAMPERED' | 'INVALID_DATA';

export type ParseResult = { ok: true; file: BackupFile } | { ok: false; reason: BackupRejection };

/**
 * Reads a backup file's text. Never throws; says why it refused instead, so the screen can
 * explain it and nothing is written before the learner has seen a preview.
 */
export async function parseBackup(text: string): Promise<ParseResult> {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, reason: 'TOO_LARGE' };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'NOT_JSON' };
  }
  const head = backupFileSchema.safeParse(raw);
  if (!head.success) {
    // A BoostJuku file with a bad header is "tampered"; anything else is simply not ours.
    const app = (raw as { app?: unknown } | null)?.app;
    return { ok: false, reason: app === BACKUP_APP_ID ? 'TAMPERED' : 'NOT_BACKUP' };
  }
  if (head.data.schemaVersion > BACKUP_SCHEMA_VERSION) {
    return { ok: false, reason: 'NEWER_VERSION' };
  }
  if ((await checksumOf(head.data.data)) !== head.data.checksum) {
    return { ok: false, reason: 'TAMPERED' };
  }
  const data = backupDataSchema.safeParse(head.data.data);
  if (!data.success) return { ok: false, reason: 'INVALID_DATA' };
  return { ok: true, file: { ...head.data, data: data.data } };
}
