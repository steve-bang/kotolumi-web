import type { Question } from '@/lib/practice/questions';

export interface Answer {
  code: string;
  correct: boolean;
}

export interface PracticeState {
  questions: Question[];
  index: number;
  /** The option picked for the current question, once answered. */
  picked: string | null;
  answers: Answer[];
  finished: boolean;
}

export type PracticeAction = { type: 'pick'; code: string } | { type: 'next' };

export function initialPractice(questions: Question[]): PracticeState {
  return { questions, index: 0, picked: null, answers: [], finished: questions.length === 0 };
}

export function currentQuestion(s: PracticeState): Question | undefined {
  return s.questions[s.index];
}

/** Whether the current question has been answered correctly (null while unanswered). */
export function isCorrect(s: PracticeState): boolean | null {
  const q = currentQuestion(s);
  return q && s.picked !== null ? s.picked === q.code : null;
}

export function practiceReducer(s: PracticeState, a: PracticeAction): PracticeState {
  const q = currentQuestion(s);
  if (!q || s.finished) return s;
  if (a.type === 'pick') {
    if (s.picked !== null || !q.options.includes(a.code)) return s; // one answer per question
    return {
      ...s,
      picked: a.code,
      answers: [...s.answers, { code: q.code, correct: a.code === q.code }],
    };
  }
  if (s.picked === null) return s; // cannot skip an unanswered question
  const index = s.index + 1;
  return { ...s, index, picked: null, finished: index >= s.questions.length };
}

export function correctCount(s: PracticeState): number {
  return s.answers.filter((a) => a.correct).length;
}

/** Distinct characters answered wrongly at least once, in the order they were first missed. */
export function missedCodes(s: PracticeState): string[] {
  return [...new Set(s.answers.filter((a) => !a.correct).map((a) => a.code))];
}
