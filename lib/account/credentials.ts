/** Pure input rules for sign-up and password changes. The minimum length comes from config. */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export interface PasswordChecks {
  longEnough: boolean;
  mixed: boolean;
}

export function passwordChecks(password: string, minLength: number): PasswordChecks {
  return {
    longEnough: password.length >= minLength,
    mixed: /[A-Za-z\p{L}]/u.test(password) && /\d/.test(password),
  };
}

export function isAcceptablePassword(password: string, minLength: number): boolean {
  const c = passwordChecks(password, minLength);
  return c.longEnough && c.mixed;
}

export type StrengthLevel = 0 | 1 | 2 | 3;

/**
 * 0 = nothing typed, 1 = weak (a rule is missing), 2 = acceptable, 3 = strong
 * (long, or mixes upper/lower case, or has a symbol).
 */
export function passwordStrength(password: string, minLength: number): StrengthLevel {
  if (password.length === 0) return 0;
  if (!isAcceptablePassword(password, minLength)) return 1;
  const extras =
    Number(password.length >= minLength + 4) +
    Number(/[a-z]/.test(password) && /[A-Z]/.test(password)) +
    Number(/[^\p{L}\d]/u.test(password));
  return extras >= 1 ? 3 : 2;
}

/** "an@gmail.com" → "an•••@gmail.com": enough to recognise the address, not to leak it. */
export function maskEmail(email: string): string {
  const at = email.indexOf('@');
  if (at <= 0) return email;
  return `${email.slice(0, Math.min(2, at))}•••${email.slice(at)}`;
}

export function initialOf(name: string, email: string | null): string {
  const source = name.trim() || email?.trim() || '?';
  return Array.from(source)[0]!.toLocaleUpperCase('vi');
}
