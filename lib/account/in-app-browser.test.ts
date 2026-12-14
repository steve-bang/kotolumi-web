import { describe, expect, it } from 'vitest';
import { isInAppBrowser } from './in-app-browser';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';

describe('isInAppBrowser', () => {
  it.each([
    `${IPHONE} Mobile/15E148 [FBAN/FBIOS;FBAV/450.0]`,
    `${IPHONE} Mobile/15E148 Instagram 300.0`,
    `${IPHONE} Mobile/15E148 Zalo iOS/600`,
    'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36',
  ])('spots %s', (ua) => expect(isInAppBrowser(ua)).toBe(true));

  it.each([
    `${IPHONE} Version/18.0 Mobile/15E148 Safari/604.1`,
    'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0 Safari/537.36',
  ])('leaves %s alone', (ua) => expect(isInAppBrowser(ua)).toBe(false));
});
