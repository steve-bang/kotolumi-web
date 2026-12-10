import { describe, expect, it } from 'vitest';
import type { Question } from '@/lib/practice/questions';
import {
  correctCount,
  currentQuestion,
  initialPractice,
  isCorrect,
  missedCodes,
  practiceReducer,
} from './practice-machine';

const qs: Question[] = [
  { mode: 'listen', code: 'a', options: ['a', 'b', 'c', 'd'] },
  { mode: 'listen', code: 'b', options: ['a', 'b', 'c', 'd'] },
];

describe('practiceReducer', () => {
  it('records the pick and whether it was right', () => {
    const s = practiceReducer(initialPractice(qs), { type: 'pick', code: 'b' });
    expect(s.picked).toBe('b');
    expect(isCorrect(s)).toBe(false);
    expect(s.answers).toEqual([{ code: 'a', correct: false }]);
  });

  it('ignores a second pick and picks outside the options', () => {
    let s = practiceReducer(initialPractice(qs), { type: 'pick', code: 'a' });
    s = practiceReducer(s, { type: 'pick', code: 'b' });
    expect(s.picked).toBe('a');
    expect(s.answers).toHaveLength(1);
    expect(practiceReducer(initialPractice(qs), { type: 'pick', code: 'zz' }).picked).toBeNull();
  });

  it('cannot move on before answering', () => {
    const s = initialPractice(qs);
    expect(practiceReducer(s, { type: 'next' })).toBe(s);
  });

  it('finishes after the last question and tallies the result', () => {
    let s = initialPractice(qs);
    s = practiceReducer(practiceReducer(s, { type: 'pick', code: 'a' }), { type: 'next' });
    expect(currentQuestion(s)?.code).toBe('b');
    expect(s.finished).toBe(false);
    s = practiceReducer(practiceReducer(s, { type: 'pick', code: 'c' }), { type: 'next' });
    expect(s.finished).toBe(true);
    expect(correctCount(s)).toBe(1);
    expect(missedCodes(s)).toEqual(['b']);
  });

  it('is finished from the start when there are no questions', () => {
    expect(initialPractice([]).finished).toBe(true);
  });
});
