import { expect, test, type Page } from '@playwright/test';
import { answerQuiz, finishLearnStep, onboard, resetEmulators } from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

// One finished lesson: 30 points, level 1, 70 points to level 2. The finish screen shows +30.
async function finishFirstLesson(page: Page) {
  await onboard(page);
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học!' })).toBeVisible();
}

test('the points label on the finish screen opens the explanation', async ({ page }) => {
  await finishFirstLesson(page);
  await page.getByRole('button', { name: /\+30 điểm/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Điểm và cấp' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Cách kiếm điểm')).toBeVisible();
  await dialog.getByRole('button', { name: 'Đã hiểu' }).click();
  await expect(dialog).toBeHidden();
});

test('the level label on Journey explains points and levels', async ({ page }) => {
  await finishFirstLesson(page);
  // Let the points write reach the server before leaving the page.
  await page.waitForTimeout(1500);
  await page.goto('/journey/');
  await page.getByRole('button', { name: /Cấp 1 · 30 điểm/ }).click();

  const dialog = page.getByRole('dialog', { name: 'Điểm và cấp' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('30/100 điểm của cấp này')).toBeVisible();
  await expect(dialog.getByText('70 điểm nữa lên cấp 2')).toBeVisible();
  await expect(dialog.getByText('+30 điểm')).toBeVisible();
  await expect(dialog.getByText('+2 điểm')).toBeVisible();
  await expect(dialog.getByText('+3 điểm')).toBeVisible();
  await expect(dialog.getByText('Lữ khách')).toBeVisible();
  await expect(dialog.getByText('Cấp 20+')).toBeVisible();
  await expect(dialog.getByText(/Cấp càng cao, cần thêm 20 điểm/)).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('the next-level label opens the same dialog', async ({ page }) => {
  await finishFirstLesson(page);
  await page.waitForTimeout(1500);
  await page.goto('/journey/');
  await page.getByRole('button', { name: /70 điểm nữa lên cấp 2/ }).click();
  await expect(page.getByRole('dialog', { name: 'Điểm và cấp' })).toBeVisible();
});
