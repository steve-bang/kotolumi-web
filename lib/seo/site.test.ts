import { describe, expect, it } from 'vitest';
import { absoluteUrl, normalizeOrigin } from './site';

describe('normalizeOrigin', () => {
  it('drops trailing slashes and any path', () => {
    expect(normalizeOrigin('https://boostjuku.com/')).toBe('https://boostjuku.com');
    expect(normalizeOrigin(' https://boostjuku.com/learn/ ')).toBe('https://boostjuku.com');
  });
  it('falls back for blank or invalid values', () => {
    expect(normalizeOrigin(undefined)).toBe('http://localhost:3000');
    expect(normalizeOrigin('')).toBe('http://localhost:3000');
    expect(normalizeOrigin('not a url')).toBe('http://localhost:3000');
  });
});

describe('absoluteUrl', () => {
  it('joins a path onto the origin', () => {
    expect(absoluteUrl('/', 'https://boostjuku.com')).toBe('https://boostjuku.com/');
    expect(absoluteUrl('/brand/og.png', 'https://boostjuku.com')).toBe(
      'https://boostjuku.com/brand/og.png',
    );
  });
});
