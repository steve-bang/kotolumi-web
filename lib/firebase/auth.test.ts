import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as sdk from 'firebase/auth';
import { continueWithGoogle } from './auth';

vi.mock('./app', () => ({ getFirebaseApp: () => ({}), useEmulator: false }));
vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({ currentUser: { isAnonymous: true } })),
  GoogleAuthProvider: Object.assign(vi.fn(), { credentialFromError: vi.fn(() => ({})) }),
  linkWithPopup: vi.fn(),
  signInWithCredential: vi.fn(async () => ({ user: { uid: 'existing' } })),
  signInWithPopup: vi.fn(),
}));

describe('continueWithGoogle', () => {
  beforeEach(() => vi.clearAllMocks());

  it('opens the popup in the same tick as the tap', () => {
    vi.mocked(sdk.linkWithPopup).mockReturnValue(new Promise(() => undefined));
    void continueWithGoogle(async () => undefined);
    expect(sdk.linkWithPopup).toHaveBeenCalledOnce();
  });

  it('waits for the guest work before switching to an existing account', async () => {
    vi.mocked(sdk.linkWithPopup).mockRejectedValue({ code: 'auth/credential-already-in-use' });
    let finish = () => {};
    const work = new Promise<void>((resolve) => (finish = resolve));
    const result = continueWithGoogle(() => work);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(sdk.signInWithCredential).not.toHaveBeenCalled();
    finish();
    await expect(result).resolves.toMatchObject({ signedInToExisting: true });
  });
});
