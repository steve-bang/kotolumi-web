import { authTarget } from '@/lib/firebase/auth';
import { buildErrorReport } from './error-report';

/** Logs the failure and describes it with what this browser knows. Client only. */
export function collectErrorReport(error: unknown, action: string): string {
  console.error(`[${action}]`, error);
  return buildErrorReport(error, {
    action,
    now: new Date(),
    page: `${window.location.origin}${window.location.pathname}`,
    userAgent: navigator.userAgent,
    online: navigator.onLine,
    ...authTarget(),
  });
}
