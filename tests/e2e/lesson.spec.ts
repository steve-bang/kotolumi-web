import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  answerQuiz,
  finishLearnStep,
  firstUid,
  LESSON_URL,
  listDocs,
  onboard,
  readDoc,
  resetEmulators,
} from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

test('guest completes the first lesson and progress is stored', async ({ page }) => {
  await page.goto(LESSON_URL);
  await expect(page.getByRole('heading', { name: 'Hàng K: か き く け こ' })).toBeVisible();
  await finishLearnStep(page);
  await expect(page.getByRole('heading', { name: 'Chữ nào đọc là "ka"?' })).toBeVisible();
  await answerQuiz(page);
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học!' })).toBeVisible();
  await expect(page.getByText('3/3')).toBeVisible();

  const uid = await firstUid();
  await expect
    .poll(async () => (await readDoc(`users/${uid}/progress/lesson.hira-k`))?.completedAt)
    .toBeTruthy();
  await expect.poll(async () => (await readDoc(`users/${uid}/days`)) !== null).toBe(true);
});

test('wrong answer shows the correct one and the explanation', async ({ page }) => {
  await page.goto(LESSON_URL);
  await finishLearnStep(page);
  await page.getByRole('button', { name: /^き/ }).click();
  await expect(page.getByText('Bạn chọn', { exact: true })).toBeVisible();
  await expect(page.getByText('Đáp án đúng', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Chưa đúng, không sao!');
  await expect(page.getByRole('button', { name: 'Tiếp tục' })).toBeEnabled();
});

test('learner resumes at the step they left', async ({ page }) => {
  await page.goto(LESSON_URL);
  await finishLearnStep(page);
  await expect(page.getByText(/LUYỆN TẬP · CÂU 1 \/ 3/)).toBeVisible();
  const uid = await firstUid();
  await expect
    .poll(async () => (await readDoc(`users/${uid}/progress/lesson.hira-k`))?.stepIndex)
    .toBeTruthy();

  await page.reload();
  await expect(page.getByText(/LUYỆN TẬP · CÂU 1 \/ 3/)).toBeVisible();
});

test('exit sheet keeps or leaves the lesson', async ({ page }) => {
  await page.goto(LESSON_URL);
  await page.getByRole('button', { name: 'Thoát bài' }).click();
  const dialog = page.getByRole('dialog', { name: 'Thoát bài học?' });
  await expect(dialog).toContainText('tiếp tục từ bước 1: Học');
  await dialog.getByRole('button', { name: 'Tiếp tục học' }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Thoát bài' }).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('a lesson code without a page falls back to the site 404', async ({ page }) => {
  await page.goto('/lesson/lesson.nope/');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible();
});

test('lesson missing from the manifest shows the not-found state', async ({ page }) => {
  await page.route('**/content/manifest.json', (route) =>
    route.fulfill({
      json: {
        schemaVersion: 1,
        version: 'x',
        roadmap: '/content/vx/roadmap.json',
        chars: '/content/vx/chars.json',
        lessons: {},
      },
    }),
  );
  await page.goto(LESSON_URL);
  await expect(page.getByRole('heading', { name: 'Không tìm thấy bài học' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
});

test('load failure offers a retry that recovers', async ({ page }) => {
  await page.route('**/content/v*/lessons/*.json', (route) => route.abort('connectionrefused'));
  await page.goto(LESSON_URL);
  await expect(page.getByRole('heading', { name: 'Không tải được bài học' })).toBeVisible();
  await page.unroute('**/content/v*/lessons/*.json');
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page.getByRole('heading', { name: 'Hàng K: か き く け こ' })).toBeVisible();
});

test('lesson screens have no detectable accessibility violations', async ({ page }) => {
  await page.goto(LESSON_URL);
  await expect(page.getByRole('heading', { name: 'Hàng K: か き く け こ' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await finishLearnStep(page);
  await page.getByRole('button', { name: /^き/ }).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('completion screen shows the learning streak', async ({ page }) => {
  await page.goto(LESSON_URL);
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(page.getByText('Chuỗi 1 ngày')).toBeVisible();
});

test('reloading right after finishing a lesson still queues its characters for review', async ({
  page,
}) => {
  await onboard(page);
  await page.goto(LESSON_URL);
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học!' })).toBeVisible();
  await page.reload();
  const uid = await firstUid();
  await expect.poll(() => listDocs(`users/${uid}/items`), { timeout: 15000 }).toHaveLength(5);
});
