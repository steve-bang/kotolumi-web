import { describe, expect, it } from 'vitest';
import { AppError } from './app-error';
import { mapFirebaseError } from './map-firebase-error';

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
  it('should fall back to UNKNOWN and keep AppError as is', () => {
    expect(mapFirebaseError(new Error('x')).code).toBe('UNKNOWN');
    const a = new AppError('NOT_FOUND');
    expect(mapFirebaseError(a)).toBe(a);
  });
});
