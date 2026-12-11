import { describe, expect, it } from 'vitest';
import { formatLegalDate } from './config';

describe('formatLegalDate', () => {
  it('turns an ISO date into dd/mm/yyyy', () => {
    expect(formatLegalDate('2026-12-11')).toBe('11/12/2026');
  });
});
