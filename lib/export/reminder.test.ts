import { describe, expect, it } from 'vitest';
import { backupReminderDays } from './reminder';

const base = {
  everyDays: 14,
  lastBackupDay: '2026-11-26',
  sinceDay: '2026-10-01',
  today: '2026-12-10',
  hasProgress: true,
};

describe('backupReminderDays', () => {
  it('should report the days since the last backup once the interval has passed', () => {
    expect(backupReminderDays(base)).toBe(14);
    expect(backupReminderDays({ ...base, lastBackupDay: '2026-11-20' })).toBe(20);
  });
  it('should stay quiet before the interval, when off, or with nothing to save', () => {
    expect(backupReminderDays({ ...base, lastBackupDay: '2026-11-27' })).toBeNull();
    expect(backupReminderDays({ ...base, everyDays: 0 })).toBeNull();
    expect(backupReminderDays({ ...base, hasProgress: false })).toBeNull();
  });
  it('should count from the start when there was never a backup', () => {
    expect(backupReminderDays({ ...base, lastBackupDay: null })).toBe(70);
    expect(backupReminderDays({ ...base, lastBackupDay: null, sinceDay: null })).toBeNull();
  });
});
