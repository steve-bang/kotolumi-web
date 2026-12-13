import { describe, expect, it } from 'vitest';
import { AppError } from './app-error';
import { firebaseErrorCode, mapFirebaseError } from './map-firebase-error';

describe('mapFirebaseError', () => {
  it('should map too-many-requests to retryable RATE_LIMITED', () => {
    const e = mapFirebaseError({ code: 'auth/too-many-requests', message: 'raw' });
    expect(e.code).toBe('RATE_LIMITED');
    expect(e.retryable).toBe(true);
  });
  it('should treat wrong password and unknown user the same (no enumeration)', () => {
    expect(mapFirebaseError({ code: 'auth/wrong-password' }).code).toBe('AUTH_INVALID');
    expect(mapFirebaseError({ code: 'auth/user-not-found' }).code).toBe('AUTH_INVALID');
  });
  it('should tell a taken email from a provider conflict and an expired link', () => {
    expect(mapFirebaseError({ code: 'auth/email-already-in-use' }).code).toBe('AUTH_EMAIL_EXISTS');
    expect(mapFirebaseError({ code: 'auth/credential-already-in-use' }).code).toBe(
      'AUTH_PROVIDER_CONFLICT',
    );
    expect(mapFirebaseError({ code: 'auth/expired-action-code' }).code).toBe('AUTH_LINK_EXPIRED');
    expect(mapFirebaseError({ code: 'auth/popup-closed-by-user' }).code).toBe('AUTH_CANCELLED');
    expect(mapFirebaseError({ code: 'auth/user-token-expired' }).code).toBe('AUTH_SESSION_EXPIRED');
  });
  it('should fall back to UNKNOWN and keep AppError as is', () => {
    expect(mapFirebaseError(new Error('x')).code).toBe('UNKNOWN');
    const a = new AppError('NOT_FOUND');
    expect(mapFirebaseError(a)).toBe(a);
  });
});

describe('firebaseErrorCode', () => {
  it('returns the raw Firebase code so it can be shown to the learner', () => {
    const e = mapFirebaseError({ code: 'auth/unauthorized-domain' });
    expect(firebaseErrorCode(e)).toBe('auth/unauthorized-domain');
  });

  it('is null when the thrown value carries no code', () => {
    expect(firebaseErrorCode(mapFirebaseError(new Error('boom')))).toBeNull();
  });
});
