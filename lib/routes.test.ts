import { describe, expect, it } from 'vitest';
import { ROUTES, situationCodeFromSlug, situationSlug } from './routes';

describe('real-life situation addresses', () => {
  it('has no dot in the URL segment and round-trips', () => {
    expect(situationSlug('sign.1')).toBe('sign-1');
    expect(situationCodeFromSlug('sign-1')).toBe('sign.1');
    expect(situationCodeFromSlug(situationSlug('menu.12'))).toBe('menu.12');
  });

  it('builds the situation route from the slug', () => {
    expect(ROUTES.realLifeSituation('station', 'station.3')).toBe('/real-life/station/station-3/');
  });
});
