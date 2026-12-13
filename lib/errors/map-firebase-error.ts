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
  'auth/email-already-in-use': { code: 'AUTH_EMAIL_EXISTS', retryable: false },
  'auth/credential-already-in-use': { code: 'AUTH_PROVIDER_CONFLICT', retryable: false },
  'auth/account-exists-with-different-credential': {
    code: 'AUTH_PROVIDER_CONFLICT',
    retryable: false,
  },
  'auth/expired-action-code': { code: 'AUTH_LINK_EXPIRED', retryable: false },
  'auth/invalid-action-code': { code: 'AUTH_LINK_EXPIRED', retryable: false },
  'auth/weak-password': { code: 'AUTH_WEAK_PASSWORD', retryable: false },
  'auth/popup-closed-by-user': { code: 'AUTH_CANCELLED', retryable: false },
  'auth/cancelled-popup-request': { code: 'AUTH_CANCELLED', retryable: false },
  'auth/user-token-expired': { code: 'AUTH_SESSION_EXPIRED', retryable: false },
  'auth/user-disabled': { code: 'AUTH_SESSION_EXPIRED', retryable: false },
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

/** The raw Firebase code ("auth/unauthorized-domain"), for support messages. Never the raw text. */
export function firebaseErrorCode(e: AppError): string | null {
  const raw = (e.cause as { code?: unknown } | null | undefined)?.code;
  return typeof raw === 'string' ? raw : null;
}
