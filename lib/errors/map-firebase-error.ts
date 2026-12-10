import { AppError, type AppErrorCode } from './app-error';

const MAP: Record<string, { code: AppErrorCode; retryable: boolean }> = {
  'auth/too-many-requests': { code: 'RATE_LIMITED', retryable: true },
  'auth/network-request-failed': { code: 'OFFLINE', retryable: true },
  unavailable: { code: 'OFFLINE', retryable: true },
  'auth/invalid-credential': { code: 'AUTH_INVALID', retryable: false },
  'auth/wrong-password': { code: 'AUTH_INVALID', retryable: false },
  'auth/user-not-found': { code: 'AUTH_INVALID', retryable: false },
  'auth/invalid-email': { code: 'AUTH_INVALID', retryable: false },
  'auth/requires-recent-login': { code: 'AUTH_REQUIRES_RECENT_LOGIN', retryable: false },
  'auth/credential-already-in-use': { code: 'AUTH_CONFLICT', retryable: false },
  'auth/email-already-in-use': { code: 'AUTH_CONFLICT', retryable: false },
  'permission-denied': { code: 'PERMISSION_DENIED', retryable: false },
  'not-found': { code: 'NOT_FOUND', retryable: false },
};

/** Converts any thrown value to AppError. Never leaks raw Firebase messages to the UI. */
export function mapFirebaseError(e: unknown): AppError {
  if (e instanceof AppError) return e;
  const raw = (e as { code?: unknown } | null)?.code;
  const key = typeof raw === 'string' ? raw.replace(/^firestore\//, '') : '';
  const hit = MAP[key];
  return hit ? new AppError(hit.code, hit.retryable, e) : new AppError('UNKNOWN', false, e);
}
