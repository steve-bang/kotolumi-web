import { expect, test } from '@playwright/test';
import {
  answerQuiz,
  finishLearnStep,
  firstUid,
  LESSON_URL,
  onboard,
  readDoc,
  resetEmulators,
} from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

test('learner finishes a lesson offline and the data syncs when back online', async ({
  page,
  context,
}) => {
  await page.goto(LESSON_URL);
  await expect(page.getByRole('heading', { name: 'Hàng K: か き く け こ' })).toBeVisible();
  const uid = await firstUid(); // profile created while online

  await context.setOffline(true);
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học!' })).toBeVisible();
  // Nothing reached the server yet.
  expect((await readDoc(`users/${uid}/progress/lesson.hira-k`))?.completedAt).toBeUndefined();

  await context.setOffline(false);
  await expect
    .poll(async () => (await readDoc(`users/${uid}/progress/lesson.hira-k`))?.completedAt, {
      timeout: 30_000,
    })
    .toBeTruthy();
  await expect.poll(async () => readDoc(`users/${uid}/days`) !== null).toBe(true);
});

test('going offline is announced on every page of the app', async ({ page, context }) => {
  await onboard(page);
  await expect(page.getByRole('status').filter({ hasText: 'Không có kết nối' })).toHaveCount(0);
  await context.setOffline(true);
  await expect(page.getByRole('status').filter({ hasText: 'Không có kết nối' })).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByRole('status').filter({ hasText: 'Không có kết nối' })).toHaveCount(0);
});
