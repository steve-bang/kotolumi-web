import { addDays } from '@/lib/time/local-date';
import type { ItemState } from './types';

/** How well the learner remembered a card, as shown on the four review buttons. */
export const GRADES = ['again', 'hard', 'good', 'easy'] as const;
export type Grade = (typeof GRADES)[number];

/** Boxes gained by a grade. `again` always falls back to box 1. */
const BOX_STEP: Record<Exclude<Grade, 'again'>, number> = { hard: 0, good: 1, easy: 2 };

/** Box an item lands in after `grade`. */
export function boxAfter(box: number, grade: Grade, boxCount: number): number {
  if (grade === 'again') return 1;
  return Math.min(Math.max(box + BOX_STEP[grade], 1), boxCount);
}

/** Days until the next review after `grade`; 0 means "again today". */
export function intervalDaysAfter(
  state: Pick<ItemState, 'box'>,
  grade: Grade,
  intervalsDays: readonly number[],
): number {
  if (grade === 'again') return 0;
  const box = boxAfter(state.box, grade, intervalsDays.length);
  return intervalsDays[box - 1] ?? intervalsDays.at(-1) ?? 1;
}

/** Pure: the item's new schedule after the learner rated it. */
export function applyGrade(
  state: ItemState,
  grade: Grade,
  now: Date,
  intervalsDays: readonly number[],
): ItemState {
  return {
    ...state,
    box: boxAfter(state.box, grade, intervalsDays.length),
    dueAt: addDays(now, intervalDaysAfter(state, grade, intervalsDays)),
    lastReviewAt: now,
    reps: state.reps + 1,
    lapses: state.lapses + (grade === 'again' ? 1 : 0),
  };
}
