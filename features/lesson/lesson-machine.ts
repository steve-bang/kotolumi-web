import type { Lesson, Question } from '@/lib/content/schema';

export interface Answer {
  questionCode: string;
  picked: string;
  correct: boolean;
}

export interface LessonState {
  stepIndex: number;
  /** Learn step: index of the char on screen. Quiz step: index of the question. */
  cursor: number;
  /** Learn step: furthest char index seen (drives "Đã xem x / y chữ"). */
  furthest: number;
  /** Quiz step: option picked for the current question, null while unanswered. */
  picked: string | null;
  answers: Answer[];
  finished: boolean;
}

export type LessonAction =
  | { type: 'selectChar'; index: number }
  | { type: 'pick'; optionCode: string }
  | { type: 'next' }
  | { type: 'back' };

export function initialState(stepIndex = 0): LessonState {
  return { stepIndex, cursor: 0, furthest: 0, picked: null, answers: [], finished: false };
}

/** Clamp a persisted step index to a valid one for this lesson. */
export function resumeIndex(lesson: Lesson, saved: number | undefined): number {
  if (saved === undefined || !Number.isInteger(saved)) return 0;
  return Math.min(Math.max(saved, 0), lesson.steps.length - 1);
}

export function currentQuestion(lesson: Lesson, s: LessonState): Question | undefined {
  const step = lesson.steps[s.stepIndex];
  return step?.kind === 'quiz' ? step.questions[s.cursor] : undefined;
}

function quizCodes(step: Lesson['steps'][number] | undefined): Set<string> {
  return new Set(step?.kind === 'quiz' ? step.questions.map((q) => q.code) : []);
}

/** Moves to a step. Entering a quiz starts it over, so its earlier answers must not count twice. */
function enterStep(lesson: Lesson, s: LessonState, stepIndex: number): LessonState {
  if (stepIndex >= lesson.steps.length) return { ...s, finished: true, picked: null };
  const codes = quizCodes(lesson.steps[stepIndex]);
  return {
    ...s,
    stepIndex,
    cursor: 0,
    furthest: 0,
    picked: null,
    answers: s.answers.filter((a) => !codes.has(a.questionCode)),
  };
}

export function lessonReducer(lesson: Lesson, s: LessonState, action: LessonAction): LessonState {
  if (s.finished) return s;
  const step = lesson.steps[s.stepIndex];
  if (!step) return s;

  switch (action.type) {
    case 'selectChar': {
      if (step.kind !== 'learn') return s;
      if (action.index < 0 || action.index >= step.chars.length) return s;
      return { ...s, cursor: action.index, furthest: Math.max(s.furthest, action.index) };
    }
    case 'pick': {
      if (step.kind !== 'quiz' || s.picked !== null) return s;
      const q = step.questions[s.cursor];
      if (!q || !q.options.some((o) => o.code === action.optionCode)) return s;
      const answer: Answer = {
        questionCode: q.code,
        picked: action.optionCode,
        correct: action.optionCode === q.answer,
      };
      return { ...s, picked: action.optionCode, answers: [...s.answers, answer] };
    }
    case 'next': {
      if (step.kind === 'lecture') return enterStep(lesson, s, s.stepIndex + 1);
      if (step.kind === 'learn') {
        return s.cursor < step.chars.length - 1
          ? lessonReducer(lesson, s, { type: 'selectChar', index: s.cursor + 1 })
          : enterStep(lesson, s, s.stepIndex + 1);
      }
      if (s.picked === null) return s; // must answer first
      return s.cursor < step.questions.length - 1
        ? { ...s, cursor: s.cursor + 1, picked: null }
        : enterStep(lesson, s, s.stepIndex + 1);
    }
    case 'back': {
      if (step.kind === 'learn' && s.cursor > 0) return { ...s, cursor: s.cursor - 1 };
      if (s.stepIndex === 0) return s;
      // Leaving a quiz discards its answers: the learner retakes it from the first question.
      const left = quizCodes(step);
      const kept = { ...s, answers: s.answers.filter((a) => !left.has(a.questionCode)) };
      return enterStep(lesson, kept, s.stepIndex - 1);
    }
  }
}

export interface LessonResult {
  correct: number;
  total: number;
  learnedChars: string[];
  itemKind: Lesson['itemKind'];
}

export function lessonResult(lesson: Lesson, s: LessonState): LessonResult {
  const total = lesson.steps.reduce(
    (n, st) => n + (st.kind === 'quiz' ? st.questions.length : 0),
    0,
  );
  return {
    correct: s.answers.filter((a) => a.correct).length,
    total,
    learnedChars: lesson.steps.flatMap((st) =>
      st.kind === 'learn' ? st.chars.map((c) => c.ch) : [],
    ),
    itemKind: lesson.itemKind,
  };
}
