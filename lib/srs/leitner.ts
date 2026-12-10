import { addDays, addHours } from '@/lib/time/local-date';
import type { ItemState } from './types';

/** First schedule for an item right after it is learned. */
export function createItem(code: string, now: Date, firstIntervalHours: number): ItemState {
  return {
    code,
    algo: 'leitner',
    box: 1,
    dueAt: addHours(now, firstIntervalHours),
    lastReviewAt: null,
    reps: 0,
    lapses: 0,
  };
}

/** Pure: `now` and intervals are passed in so it is trivial to test and configure. */
export function nextState(
  state: ItemState,
  correct: boolean,
  now: Date,
  intervalsDays: readonly number[],
): ItemState {
  const maxBox = intervalsDays.length;
  const box = correct ? Math.min(state.box + 1, maxBox) : 1;
  const days = intervalsDays[box - 1] ?? intervalsDays[maxBox - 1] ?? 1;
  return {
    ...state,
    box,
    dueAt: addDays(now, days),
    lastReviewAt: now,
    reps: state.reps + 1,
    lapses: state.lapses + (correct ? 0 : 1),
  };
}
