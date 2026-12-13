import { AppError } from './app-error';

/** Where and when the failure happened. Passed in, so building a report stays pure. */
export interface ErrorContext {
  action: string;
  now: Date;
  /** Origin and path only: query strings can carry one-time codes. */
  page: string;
  userAgent: string;
  online: boolean;
  projectId?: string;
  authDomain?: string;
}

const REDACTIONS: [RegExp, string][] = [
  [/(https?:\/\/[^\s?#]+)[?#][^\s)]*/g, '$1?[redacted]'],
  [/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email]'],
  [/eyJ[\w-]+\.[\w-]+\.[\w-]*/g, '[token]'],
  [/ya29\.[\w-]+/g, '[token]'],
  [/AIza[\w-]{20,}/g, '[api-key]'],
];

const redact = (text: string) =>
  REDACTIONS.reduce((out, [pattern, label]) => out.replace(pattern, label), text);

function field(value: unknown, key: 'code' | 'message'): string {
  const v = (value as Record<string, unknown> | null | undefined)?.[key];
  return typeof v === 'string' && v ? v : '-';
}

/**
 * Plain text a learner can send to a developer. Only named fields are read: Firebase errors also
 * carry `customData` (email, tokens), which must never end up in here.
 */
export function buildErrorReport(error: unknown, context: ErrorContext): string {
  const wrapped = error instanceof AppError ? error : undefined;
  const source = wrapped ? (wrapped.cause ?? wrapped) : error;
  const rows: [string, string][] = [
    ['action', context.action],
    ['code', field(source, 'code')],
    ['appCode', wrapped?.code ?? '-'],
    ['message', redact(field(source, 'message'))],
    ['time', context.now.toISOString()],
    ['page', context.page],
    ['online', String(context.online)],
    ['projectId', context.projectId ?? '-'],
    ['authDomain', context.authDomain ?? '-'],
    ['userAgent', context.userAgent],
  ];
  return rows.map(([name, value]) => `${name}: ${value}`).join('\n');
}
