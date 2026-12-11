import { beforeEach, describe, expect, it } from 'vitest';
import { getConfig, setConfigOverrides } from './config-store';
import { CONFIG } from './keys';

describe('config-store', () => {
  beforeEach(() => setConfigOverrides({}));

  it('should return defaults when nothing is fetched', () => {
    expect(getConfig(CONFIG.reviewSessionSize)).toBe(20);
    expect(getConfig(CONFIG.featureRealLife)).toBe(false);
  });
  it('should coerce Remote Config strings to the right type', () => {
    setConfigOverrides({
      [CONFIG.reviewSessionSize]: '15',
      [CONFIG.reviewLeitnerIntervalsDays]: '[2,4,8]',
      [CONFIG.featurePlacementTest]: 'true',
    });
    expect(getConfig(CONFIG.reviewSessionSize)).toBe(15);
    expect(getConfig(CONFIG.reviewLeitnerIntervalsDays)).toEqual([2, 4, 8]);
    expect(getConfig(CONFIG.featurePlacementTest)).toBe(true);
  });
  it('should fall back to default on malformed values', () => {
    setConfigOverrides({
      [CONFIG.reviewLeitnerIntervalsDays]: 'oops',
      [CONFIG.reviewSessionSize]: 'abc',
    });
    expect(getConfig(CONFIG.reviewLeitnerIntervalsDays)).toEqual([1, 3, 7, 14, 30]);
    expect(getConfig(CONFIG.reviewSessionSize)).toBe(20);
  });
});
