import { describe, expect, it } from 'vitest';
import {
  currentCode,
  initialReview,
  remembered,
  reviewReducer,
  type ReviewState,
} from './review-machine';

const rate = (s: ReviewState, grade: 'again' | 'hard' | 'good' | 'easy') =>
  reviewReducer(reviewReducer(s, { type: 'reveal' }), { type: 'rate', grade });

describe('reviewReducer', () => {
  it('should start on the first card with the answer hidden', () => {
    const s = initialReview(['a', 'b']);
    expect(currentCode(s)).toBe('a');
    expect(s).toMatchObject({ total: 2, done: 0, revealed: false, finished: false });
  });
  it('should not rate a card before its answer is revealed', () => {
    const s = initialReview(['a']);
    expect(reviewReducer(s, { type: 'rate', grade: 'good' })).toBe(s);
  });
  it('should move on and count a finished card', () => {
    const s = rate(initialReview(['a', 'b']), 'good');
    expect(s).toMatchObject({ pending: ['b'], done: 1, revealed: false, finished: false });
  });
  it('should finish after the last card', () => {
    expect(rate(initialReview(['a']), 'easy').finished).toBe(true);
  });
  it('should put an "again" card back at the end and remember it was forgotten', () => {
    let s = rate(initialReview(['a', 'b']), 'again');
    expect(s).toMatchObject({ pending: ['b', 'a'], done: 0, forgotten: ['a'], finished: false });
    s = rate(s, 'good');
    s = rate(s, 'hard');
    expect(s).toMatchObject({ finished: true, done: 2, forgotten: ['a'] });
    expect(remembered(s)).toBe(1);
  });
  it('should not list the same forgotten card twice', () => {
    let s = rate(initialReview(['a']), 'again');
    s = rate(s, 'again');
    expect(s.forgotten).toEqual(['a']);
  });
  it('should be finished from the start with no cards', () => {
    expect(initialReview([]).finished).toBe(true);
  });
  it('should ignore actions once finished', () => {
    const s = rate(initialReview(['a']), 'good');
    expect(reviewReducer(s, { type: 'reveal' })).toBe(s);
  });
});
