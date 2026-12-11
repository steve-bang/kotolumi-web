import { describe, expect, it } from 'vitest';
import { absoluteUrl, normalizeOrigin } from './site';

describe('normalizeOrigin', () => {
  it('drops trailing slashes and any path', () => {
    expect(normalizeOrigin('https://kotolumi.com/')).toBe('https://kotolumi.com');
    expect(normalizeOrigin(' https://kotolumi.com/learn/ ')).toBe('https://kotolumi.com');
  });
  it('falls back for blank or invalid values', () => {
    expect(normalizeOrigin(undefined)).toBe('http://localhost:3000');
    expect(normalizeOrigin('')).toBe('http://localhost:3000');
    expect(normalizeOrigin('not a url')).toBe('http://localhost:3000');
  });
});

describe('absoluteUrl', () => {
  it('joins a path onto the origin', () => {
    expect(absoluteUrl('/', 'https://kotolumi.com')).toBe('https://kotolumi.com/');
    expect(absoluteUrl('/brand/og.png', 'https://kotolumi.com')).toBe(
      'https://kotolumi.com/brand/og.png',
    );
  });
});
