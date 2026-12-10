import { getApp } from 'firebase/app';
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';
import { getFirebaseApp, useEmulator } from './app';

let db: Firestore | undefined;

/** Offline persistence on (multi-tab). Falls back to memory cache if unsupported. */
export function getDb(): Firestore {
  if (db) return db;
  const app = getFirebaseApp();
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    db = getFirestore(getApp());
  }
  if (useEmulator) {
    try {
      connectFirestoreEmulator(db, '127.0.0.1', 8080);
    } catch {
      /* already connected */
    }
  }
  return db;
}
