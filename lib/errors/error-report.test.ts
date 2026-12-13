import { describe, expect, it } from 'vitest';
import { buildErrorReport } from './error-report';
import { mapFirebaseError } from './map-firebase-error';

const context = {
  action: 'google-sign-in',
  now: new Date('2026-12-13T00:00:00Z'),
  page: 'https://boostjuku.com/login/',
  userAgent: 'test-agent',
  online: true,
};

describe('buildErrorReport', () => {
  it('should keep the raw Firebase code behind a mapped error', () => {
    const report = buildErrorReport(
      mapFirebaseError({ code: 'auth/unauthorized-domain', message: 'Firebase: Error.' }),
      context,
    );
    expect(report).toContain('code: auth/unauthorized-domain');
    expect(report).toContain('appCode: UNKNOWN');
    expect(report).toContain('time: 2026-12-13T00:00:00.000Z');
  });

  it('should redact emails, tokens, keys and query strings', () => {
    const report = buildErrorReport(
      {
        message:
          'an@example.com eyJa.eyJb.sig ya29.abc AIzaSyA1234567890123456789012 https://x.dev/a?oobCode=secret',
      },
      context,
    );
    for (const secret of ['an@example.com', 'eyJa', 'ya29.abc', 'AIzaSy', 'secret'])
      expect(report).not.toContain(secret);
  });

  it('should never read customData', () => {
    const report = buildErrorReport(
      { code: 'auth/x', customData: { _tokenResponse: 'hidden-value' } },
      context,
    );
    expect(report).not.toContain('hidden-value');
  });

  it('should cope with values that are not errors', () => {
    expect(buildErrorReport(null, context)).toContain('code: -');
  });
});
