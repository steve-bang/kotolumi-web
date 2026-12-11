import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lessonSchema } from '@/lib/content/schema';
import {
  currentQuestion,
  initialState,
  lessonReducer,
  lessonResult,
  resumeIndex,
  type LessonAction,
  type LessonState,
} from './lesson-machine';

const lesson = lessonSchema.parse(
  JSON.parse(readFileSync('tests/fixtures/content/lessons/lesson.hira-k.json', 'utf8')),
);
const run = (actions: LessonAction[], from: LessonState = initialState()) =>
  actions.reduce((s, a) => lessonReducer(lesson, s, a), from);
const next: LessonAction = { type: 'next' };
const toQuiz = () => run(Array(5).fill(next)); // 5 chars -> quiz

describe('lessonReducer – learn step', () => {
  it('should walk through chars and track the furthest one seen', () => {
    const s = run([next, next, { type: 'back' }]);
    expect(s).toMatchObject({ stepIndex: 0, cursor: 1, furthest: 2 });
  });
  it('should let the learner jump to a char via the chips', () => {
    expect(run([{ type: 'selectChar', index: 3 }])).toMatchObject({ cursor: 3, furthest: 3 });
  });
  it('should ignore out-of-range char selection', () => {
    expect(run([{ type: 'selectChar', index: 9 }])).toMatchObject({ cursor: 0 });
  });
  it('should move to the quiz after the last char', () => {
    expect(toQuiz()).toMatchObject({ stepIndex: 1, cursor: 0, picked: null });
  });
  it('should not go back before the first char of the first step', () => {
    expect(run([{ type: 'back' }])).toEqual(initialState());
  });
});

describe('lessonReducer – quiz step', () => {
  it('should not advance until the question is answered', () => {
    expect(lessonReducer(lesson, toQuiz(), next)).toMatchObject({ cursor: 0, picked: null });
  });
  it('should record a correct and a wrong answer', () => {
    let s = run([{ type: 'pick', optionCode: 'hira.ka' }], toQuiz());
    expect(s.answers).toEqual([{ questionCode: 'q.hira-k.1', picked: 'hira.ka', correct: true }]);
    s = run([next, { type: 'pick', optionCode: 'hira.ka' }], s);
    expect(s.answers[1]).toMatchObject({ questionCode: 'q.hira-k.2', correct: false });
  });
  it('should lock the first answer', () => {
    const s = run(
      [
        { type: 'pick', optionCode: 'hira.ki' },
        { type: 'pick', optionCode: 'hira.ka' },
      ],
      toQuiz(),
    );
    expect(s.answers).toHaveLength(1);
    expect(s.picked).toBe('hira.ki');
  });
  it('should reject an option that is not in the question', () => {
    expect(run([{ type: 'pick', optionCode: 'hira.zz' }], toQuiz()).answers).toHaveLength(0);
  });
  it('should finish after the last question and report the result', () => {
    const answers: LessonAction[] = [
      { type: 'pick', optionCode: 'hira.ka' },
      next,
      { type: 'pick', optionCode: 'hira.ko' },
      next,
      { type: 'pick', optionCode: 'hira.ke' },
      next,
    ];
    const s = run(answers, toQuiz());
    expect(s.finished).toBe(true);
    expect(lessonResult(lesson, s)).toEqual({
      correct: 2,
      total: 3,
      learnedChars: ['か', 'き', 'く', 'け', 'こ'],
      itemKind: 'kana',
    });
  });
  it('should restart the quiz without double counting when going back and returning', () => {
    let s = run([{ type: 'pick', optionCode: 'hira.ka' }, { type: 'back' }], toQuiz());
    expect(s).toMatchObject({ stepIndex: 0, answers: [] });
    s = run(Array(5).fill(next), s);
    expect(currentQuestion(lesson, s)?.code).toBe('q.hira-k.1');
    expect(s.answers).toHaveLength(0);
  });
  it('should ignore actions once finished', () => {
    const s = { ...initialState(), finished: true };
    expect(lessonReducer(lesson, s, next)).toBe(s);
  });
});

describe('resumeIndex', () => {
  it('should clamp and sanitise the saved step', () => {
    expect(resumeIndex(lesson, undefined)).toBe(0);
    expect(resumeIndex(lesson, 1)).toBe(1);
    expect(resumeIndex(lesson, 99)).toBe(1);
    expect(resumeIndex(lesson, -3)).toBe(0);
    expect(resumeIndex(lesson, 1.5)).toBe(0);
  });
});

describe('lecture step', () => {
  const lecture = {
    kind: 'lecture' as const,
    label: 'Bài giảng',
    title: 'Giới thiệu',
    blocks: [
      { type: 'text' as const, body: 'Nội dung' },
      { type: 'summary' as const, items: ['Ý chính'] },
    ],
  };
  const withLecture = { ...lesson, steps: [lecture, ...lesson.steps] };

  it('should move from the lecture to the first card step on next', () => {
    const s = lessonReducer(withLecture, initialState(0), next);
    expect(s).toMatchObject({ stepIndex: 1, cursor: 0, finished: false });
  });

  it('should return to the lecture from the first card with back', () => {
    const s = lessonReducer(withLecture, initialState(1), { type: 'back' });
    expect(s.stepIndex).toBe(0);
  });

  it('should keep the lecture out of the result', () => {
    expect(lessonResult(withLecture, initialState(0)).total).toBe(
      lessonResult(lesson, initialState(0)).total,
    );
  });
});
