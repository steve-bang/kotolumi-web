/**
 * When to invite a guest to sign in, and with which message. Pure: the caller passes in how old the
 * guest is and what they have done.
 */

export type PromptVariant = 'learned' | 'streak';

export interface PromptInput {
  /** Calendar days since the guest's first visit, in the learner's time zone. */
  ageDays: number;
  /** Days since the first visit on which the invitation is due, e.g. [3, 7, 15]. */
  schedule: readonly number[];
  /** The latest milestone already shown; 0 when none was. */
  shownUpTo: number;
  /** Characters and words in the review queue. */
  learned: number;
  streak: number;
}

export interface PromptDecision {
  variant: PromptVariant;
  /** Remember this so the same milestone, or an earlier one, is never shown again. */
  milestone: number;
}

const STREAK_FROM = 2;

/** The latest milestone that is due and not yet shown; null when there is none. */
export function dueMilestone(
  ageDays: number,
  schedule: readonly number[],
  shownUpTo: number,
): number | null {
  const passed = schedule.filter((day) => day <= ageDays && day > shownUpTo);
  return passed.length > 0 ? Math.max(...passed) : null;
}

export function decidePrompt(input: PromptInput): PromptDecision | null {
  // Nothing learned yet means there is no win to talk about, and nothing to lose.
  if (input.learned <= 0) return null;
  const milestone = dueMilestone(input.ageDays, input.schedule, input.shownUpTo);
  if (milestone === null) return null;
  return { variant: input.streak >= STREAK_FROM ? 'streak' : 'learned', milestone };
}
