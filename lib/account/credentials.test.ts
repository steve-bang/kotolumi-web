import { describe, expect, it } from 'vitest';
import {
  initialOf,
  isAcceptablePassword,
  isValidEmail,
  maskEmail,
  normalizeEmail,
  passwordChecks,
  passwordStrength,
} from './credentials';

describe('isValidEmail', () => {
  it('should accept ordinary addresses and reject malformed ones', () => {
    expect(isValidEmail('an@gmail.com')).toBe(true);
    expect(isValidEmail('  an@gmail.com ')).toBe(true);
    for (const bad of ['', 'an', 'an@', '@gmail.com', 'an@gmail', 'a n@gmail.com']) {
      expect(isValidEmail(bad)).toBe(false);
    }
  });
  it('should normalise case and spaces', () => {
    expect(normalizeEmail('  An@Gmail.COM ')).toBe('an@gmail.com');
  });
});

describe('passwordChecks', () => {
  it('should require the configured length and both letters and digits', () => {
    expect(passwordChecks('abc12', 8)).toEqual({ longEnough: false, mixed: true });
    expect(passwordChecks('abcdefgh', 8)).toEqual({ longEnough: true, mixed: false });
    expect(passwordChecks('12345678', 8)).toEqual({ longEnough: true, mixed: false });
    expect(isAcceptablePassword('hoctiengnhat1', 8)).toBe(true);
    expect(isAcceptablePassword('hoctiengnhat1', 20)).toBe(false);
  });
});

describe('passwordStrength', () => {
  it('should grade empty, weak, acceptable and strong passwords', () => {
    expect(passwordStrength('', 8)).toBe(0);
    expect(passwordStrength('abc', 8)).toBe(1);
    expect(passwordStrength('abcdefg1', 8)).toBe(2);
    expect(passwordStrength('hoctiengnhat1', 8)).toBe(3); // long
    expect(passwordStrength('Abcdefg1', 8)).toBe(3); // mixed case
    expect(passwordStrength('abcdef1!', 8)).toBe(3); // symbol
  });
});

describe('maskEmail / initialOf', () => {
  it('should keep two characters of the name and the whole domain', () => {
    expect(maskEmail('an@gmail.com')).toBe('an•••@gmail.com');
    expect(maskEmail('nguyen.van@x.vn')).toBe('ng•••@x.vn');
    expect(maskEmail('a@x.vn')).toBe('a•••@x.vn');
    expect(maskEmail('not-an-email')).toBe('not-an-email');
  });
  it('should take the first letter of the name, else of the email', () => {
    expect(initialOf('an Nguyễn', null)).toBe('A');
    expect(initialOf('', 'sang@x.vn')).toBe('S');
    expect(initialOf('', null)).toBe('?');
    expect(initialOf('đạt', null)).toBe('Đ');
  });
});
