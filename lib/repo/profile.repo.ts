import { doc, getDoc, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { markOnboarded, readOnboarded } from './onboarded-flag';
import { profileSchema, type Profile } from './schemas';

/** Reads the profile, creating a default one for new (guest) users. */
export async function getOrCreateProfile(uid: string, timeZone: string): Promise<Profile> {
  const ref = doc(getDb(), paths.user(uid));
  try {
    const snap = await getDoc(ref);
    // A write still waiting for the server has serverTimestamp() fields: read them as estimates.
    if (snap.exists())
      return withLocalOnboarding(
        uid,
        profileSchema.parse(snap.data({ serverTimestamps: 'estimate' })),
      );
    const fresh = profileSchema.parse({ timeZone });
    await setDoc(ref, { ...fresh, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    return fresh;
  } catch (e) {
    throw mapFirebaseError(e);
  }
}

/** See onboarded-flag.ts: trusts the local flag when the server copy is not up to date yet. */
function withLocalOnboarding(uid: string, profile: Profile): Profile {
  if (profile.onboardedAt) {
    // Learned from the server (e.g. an account signed in on this device): remember it here too.
    if (readOnboarded(uid) === null) markOnboarded(uid, profile.onboardedAt.toDate().getTime());
    return profile;
  }
  const ms = readOnboarded(uid);
  return ms === null ? profile : { ...profile, onboardedAt: Timestamp.fromMillis(ms) };
}

export type ProfilePatch = Partial<
  Pick<
    Profile,
    'displayName' | 'level' | 'scripts' | 'dailyGoalMinutes' | 'display' | 'habit' | 'backup'
  >
>;

/** Saves a settings change. Do not await while offline; show `profile` right away. */
export function updateProfile(
  uid: string,
  current: Profile,
  patch: ProfilePatch,
): { profile: Profile; write: Promise<void> } {
  const profile: Profile = { ...current, ...patch };
  const write = setDoc(
    doc(getDb(), paths.user(uid)),
    { ...patch, updatedAt: serverTimestamp() },
    { merge: true },
  );
  return { profile, write };
}

/**
 * Saves the onboarding choices and stamps `onboardedAt`. Do not await while offline.
 * The returned profile is what the UI should show immediately (local cache is updated at once).
 */
export function completeOnboarding(
  uid: string,
  current: Profile,
  patch: ProfilePatch,
): { profile: Profile; write: Promise<void> } {
  const onboardedAt = Timestamp.now();
  markOnboarded(uid, onboardedAt.toMillis());
  const profile: Profile = { ...current, ...patch, onboardedAt };
  const write = setDoc(
    doc(getDb(), paths.user(uid)),
    { ...patch, onboardedAt: serverTimestamp(), updatedAt: serverTimestamp() },
    { merge: true },
  );
  return { profile, write };
}
