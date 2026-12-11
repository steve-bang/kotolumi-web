/** The code shown on the error screen so a learner can report it. */
export const FALLBACK_ERROR_CODE = 'KJ-500';

/**
 * `KJ-` plus the error digest when the framework provides one, else a fixed code.
 * `error` is whatever was thrown, so nothing is assumed about its shape.
 */
export function errorCode(error: unknown): string {
  const digest =
    typeof error === 'object' && error !== null && 'digest' in error
      ? (error as { digest: unknown }).digest
      : undefined;
  return typeof digest === 'string' && /^[A-Za-z0-9]{1,16}$/.test(digest)
    ? `KJ-${digest}`
    : FALLBACK_ERROR_CODE;
}
