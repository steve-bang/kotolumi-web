import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearSyncError,
  getSyncSnapshot,
  resetSyncState,
  writeSettled,
  writeStarted,
} from './sync-state';

describe('sync state', () => {
  beforeEach(resetSyncState);

  it('should count writes in flight and stamp the moment the queue empties', () => {
    writeStarted();
    writeStarted();
    writeSettled(true, 100);
    expect(getSyncSnapshot()).toMatchObject({ pending: 1, lastSyncedAt: 0 });
    writeSettled(true, 200);
    expect(getSyncSnapshot()).toMatchObject({ pending: 0, lastSyncedAt: 200, failed: false });
  });
  it('should flag a rejected write until cleared, without faking a sync time', () => {
    writeStarted();
    writeSettled(false, 300);
    expect(getSyncSnapshot()).toMatchObject({ pending: 0, lastSyncedAt: 0, failed: true });
    clearSyncError();
    expect(getSyncSnapshot().failed).toBe(false);
  });
  it('should never go below zero', () => {
    writeSettled(true, 1);
    expect(getSyncSnapshot().pending).toBe(0);
  });
});
