'use client';
import { useSyncExternalStore } from 'react';
import { useOnline } from '@/lib/hooks/use-online';
import { getSyncSnapshot, subscribeSync } from '@/lib/repo';
import { useSessionStore } from './session.store';

export type SyncState = 'synced' | 'syncing' | 'offline' | 'error';

export interface SyncStatus {
  state: SyncState;
  /** Writes still waiting for the server. */
  pending: number;
  /** epoch ms of the last confirmed sync; falls back to the profile's last server update. */
  lastSyncedAt: number;
}

/** What the sidebar card and the account screens say about sync. Never blocks the learner. */
export function useSyncStatus(): SyncStatus {
  const snap = useSyncExternalStore(subscribeSync, getSyncSnapshot, getSyncSnapshot);
  const online = useOnline();
  const session = useSessionStore();
  const profileAt =
    session.status === 'ready' ? (session.profile.updatedAt?.toDate().getTime() ?? 0) : 0;
  const state: SyncState = snap.failed
    ? 'error'
    : !online
      ? 'offline'
      : snap.pending > 0
        ? 'syncing'
        : 'synced';
  return { state, pending: snap.pending, lastSyncedAt: Math.max(snap.lastSyncedAt, profileAt) };
}
