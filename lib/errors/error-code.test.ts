import { describe, expect, it } from 'vitest';
import { errorCode, FALLBACK_ERROR_CODE } from './error-code';

describe('errorCode', () => {
  it('should use the digest when the framework gives one', () => {
    expect(errorCode(Object.assign(new Error('x'), { digest: 'a1B2c3' }))).toBe('KJ-a1B2c3');
  });

  it.each([undefined, null, 'boom', 42, new Error('x'), { digest: 7 }, { digest: 'has space' }])(
    'should fall back for %s',
    (thrown) => {
      expect(errorCode(thrown)).toBe(FALLBACK_ERROR_CODE);
    },
  );
});
