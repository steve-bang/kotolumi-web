import { expect, test, type Page } from '@playwright/test';
import { answerQuiz, finishLearnStep, firstUid, onboard, resetEmulators, seedDay } from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

/** Starts with `points` already earned, then finishes the first lesson (+30). */
async function finishLessonWith(page: Page, points: number) {
  await onboard(page);
  await seedDay(await firstUid(), '2026-12-01', { points });
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học!' })).toBeVisible();
}

test('finishing a lesson across a level shows the level-up dialog', async ({ page }) => {
  await finishLessonWith(page, 80); // 80 + 30 = 110: level 2
  const dialog = page.getByRole('dialog', { name: 'Lên cấp 2!' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Tân binh')).toBeVisible();
  await expect(dialog.getByText('110 điểm nữa lên cấp 3')).toBeVisible();
  await dialog.getByRole('button', { name: 'Tiếp tục' }).click();
  await expect(dialog).toBeHidden();
});

test('reaching a new title shows the milestone version', async ({ page }) => {
  await finishLessonWith(page, 490); // 490 + 30 = 520: level 5, Lữ khách
  const dialog = page.getByRole('dialog', { name: 'Lên cấp 5!' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Danh hiệu mới')).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Lữ khách' })).toBeVisible();
  await expect(dialog.getByText('Danh hiệu tiếp theo: Kiếm khách ở cấp 10')).toBeVisible();
});

test('no dialog when the level stays the same', async ({ page }) => {
  await finishLessonWith(page, 0); // 30 points: still level 1
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
