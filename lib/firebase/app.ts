import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';

export const useEmulator = process.env.NEXT_PUBLIC_USE_EMULATOR === 'true';

function readConfig() {
  return {
    // The Auth SDK rejects an empty key even against the emulator.
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? (useEmulator ? 'demo-api-key' : undefined),
    // Popups (Google sign-in) need a domain even against the emulator, which serves its own handler.
    authDomain:
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??
      (useEmulator ? 'demo-kotolumi.firebaseapp.com' : undefined),
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'demo-kotolumi',
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
}

/** Singleton. Client only: import from client components / lib/repo, never at build time. */
export function getFirebaseApp(): FirebaseApp {
  return getApps().length > 0 ? getApp() : initializeApp(readConfig());
}
