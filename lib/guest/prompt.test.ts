import { describe, expect, it } from 'vitest';
import { decidePrompt, dueMilestone, type PromptInput } from './prompt';

const schedule = [3, 7, 15];
const input: PromptInput = { ageDays: 3, schedule, shownUpTo: 0, learned: 15, streak: 1 };

describe('dueMilestone', () => {
  it('should wait until the first milestone', () => {
    expect(dueMilestone(2, schedule, 0)).toBeNull();
    expect(dueMilestone(3, schedule, 0)).toBe(3);
  });

  it('should show each milestone once', () => {
    expect(dueMilestone(6, schedule, 3)).toBeNull();
    expect(dueMilestone(7, schedule, 3)).toBe(7);
    expect(dueMilestone(15, schedule, 7)).toBe(15);
  });

  it('should show only the latest milestone to someone who was away', () => {
    expect(dueMilestone(20, schedule, 0)).toBe(15);
    expect(dueMilestone(21, schedule, 15)).toBeNull();
  });
});

describe('decidePrompt', () => {
  it('should celebrate what was learned', () => {
    expect(decidePrompt(input)).toEqual({ variant: 'learned', milestone: 3 });
  });

  it('should talk about the streak from the second day in a row', () => {
    expect(decidePrompt({ ...input, streak: 2 })?.variant).toBe('streak');
  });

  it('should stay quiet for a guest who has learned nothing', () => {
    expect(decidePrompt({ ...input, learned: 0, streak: 5 })).toBeNull();
  });
});
