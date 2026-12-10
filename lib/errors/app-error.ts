export type AppErrorCode =
  | 'OFFLINE'
  | 'RATE_LIMITED'
  | 'AUTH_INVALID'
  | 'AUTH_REQUIRES_RECENT_LOGIN'
  | 'AUTH_EMAIL_EXISTS'
  | 'AUTH_PROVIDER_CONFLICT'
  | 'AUTH_LINK_EXPIRED'
  | 'AUTH_WEAK_PASSWORD'
  | 'AUTH_CANCELLED'
  | 'AUTH_SESSION_EXPIRED'
  | 'PERMISSION_DENIED'
  | 'NOT_FOUND'
  | 'INVALID_DATA'
  | 'UNKNOWN';

export class AppError extends Error {
  constructor(
    public readonly code: AppErrorCode,
    public readonly retryable = false,
    public readonly cause?: unknown,
  ) {
    super(code);
    this.name = 'AppError';
  }
}
