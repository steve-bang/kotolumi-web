import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDb } from '@/lib/firebase/firestore';
import { paths } from '@/lib/firebase/paths';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { profileSchema, type Profile } from './schemas';

/** Reads the profile, creating a default one for new (guest) users. */
export async function getOrCreateProfile(uid: string, timeZone: string): Promise<Profile> {
  const ref = doc(getDb(), paths.user(uid));
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) return profileSchema.parse(snap.data());
    const fresh = profileSchema.parse({ timeZone });
    await setDoc(ref, { ...fresh, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    return fresh;
  } catch (e) {
    throw mapFirebaseError(e);
  }
}
