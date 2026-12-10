import type { Grade } from '@/lib/srs/grade';

export interface ReviewState {
  /** Item codes still to rate; the head is the card on screen. */
  pending: string[];
  /** Cards in the session (re-queued cards are not counted twice). */
  total: number;
  /** Cards rated hard/good/easy, i.e. finished. */
  done: number;
  /** Cards rated "again" at least once. */
  forgotten: string[];
  revealed: boolean;
  finished: boolean;
}

export type ReviewAction = { type: 'reveal' } | { type: 'rate'; grade: Grade };

export function initialReview(codes: readonly string[]): ReviewState {
  return {
    pending: [...codes],
    total: codes.length,
    done: 0,
    forgotten: [],
    revealed: false,
    finished: codes.length === 0,
  };
}

export const currentCode = (s: ReviewState): string | undefined => s.pending[0];

/** Pure transitions. "Again" puts the card back at the end so it is seen once more this session. */
export function reviewReducer(s: ReviewState, a: ReviewAction): ReviewState {
  if (s.finished) return s;
  if (a.type === 'reveal') return s.revealed ? s : { ...s, revealed: true };
  if (!s.revealed) return s; // a card cannot be rated before its answer is seen
  const [head, ...rest] = s.pending;
  if (head === undefined) return s;
  if (a.grade === 'again') {
    return {
      ...s,
      pending: [...rest, head],
      forgotten: s.forgotten.includes(head) ? s.forgotten : [...s.forgotten, head],
      revealed: false,
    };
  }
  return { ...s, pending: rest, done: s.done + 1, revealed: false, finished: rest.length === 0 };
}

/** Cards remembered without ever pressing "again". */
export const remembered = (s: ReviewState): number => s.total - s.forgotten.length;
