import { peekSignedInUid } from '@/lib/firebase/auth';
import { readOnboarded } from './onboarded-flag';

/**
 * True when the person Firebase restored on this device has finished onboarding here. The landing
 * page uses it to offer "continue" only when Home would actually open: after a sign-out or an
 * account deletion the device holds a brand-new guest, and Home would send that guest back.
 * Never signs anyone in.
 */
export async function isReturningHere(): Promise<boolean> {
  try {
    const uid = await peekSignedInUid();
    return uid !== null && readOnboarded(uid) !== null;
  } catch {
    return false;
  }
}
