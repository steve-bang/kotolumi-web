import { beforeEach, describe, expect, it } from 'vitest';
import { useOnboardingStore } from './onboarding.store';

describe('onboarding store', () => {
  beforeEach(() => useOnboardingStore.getState().reset());

  it('should start from the recommended defaults', () => {
    const s = useOnboardingStore.getState();
    expect(s).toMatchObject({
      level: 'new',
      dailyGoalMinutes: 20,
      display: { romaji: true, furigana: true, autoPronounce: false },
    });
  });
  it('should update one display switch without touching the others', () => {
    useOnboardingStore.getState().setDisplay({ furigana: false });
    expect(useOnboardingStore.getState().display).toEqual({
      romaji: true,
      furigana: false,
      autoPronounce: false,
    });
  });
  it('should restore the defaults on reset', () => {
    const s = useOnboardingStore.getState();
    s.setLevel('some');
    s.setGoal(30);
    s.reset();
    expect(useOnboardingStore.getState()).toMatchObject({ level: 'new', dailyGoalMinutes: 20 });
  });
});
