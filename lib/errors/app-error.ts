export type AppErrorCode =
  | 'OFFLINE'
  | 'RATE_LIMITED'
  | 'AUTH_INVALID'
  | 'AUTH_REQUIRES_RECENT_LOGIN'
  | 'AUTH_CONFLICT'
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
