import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { answerQuiz, finishLearnStep, LESSON_URL, resetEmulators } from './helpers';

const DAY = 86_400_000;
const WIN = /Bạn đã học được 5 chữ Nhật/;
const complete = (page: Page) => page.getByRole('heading', { name: 'Hoàn thành bài học!' });

test.beforeEach(async () => {
  await resetEmulators();
});

async function finishLesson(page: Page) {
  await page.goto(LESSON_URL);
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(complete(page)).toBeVisible();
}

test('a guest is not asked to sign in on the first day', async ({ page }) => {
  await finishLesson(page);
  await page.waitForTimeout(3000); // longer than ui.guest_prompt_delay_ms
  await expect(page.getByRole('dialog', { name: WIN })).toBeHidden();
});

test('after three days the win is celebrated once, and can be put off', async ({ page }) => {
  await page.goto(LESSON_URL); // first visit: the guest is created today
  await expect(page.getByRole('heading', { name: 'Hàng K: か き く け こ' })).toBeVisible();
  await page.clock.setFixedTime(new Date(Date.now() + 3 * DAY));

  await finishLesson(page);
  const dialog = page.getByRole('dialog', { name: WIN });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Lưu bằng Google' })).toBeEnabled();
  await page.waitForTimeout(500); // let the sheet finish sliding in before measuring contrast
  const axe = await new AxeBuilder({ page }).include('dialog[open]').analyze();
  expect(axe.violations).toEqual([]);

  await dialog.getByRole('button', { name: 'Để sau' }).click();
  await expect(dialog).toBeHidden();

  await finishLesson(page);
  await page.waitForTimeout(3000);
  await expect(page.getByRole('dialog', { name: WIN })).toBeHidden();
});

test.describe('inside another app', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0]',
  });

  test('a guest is told once to switch to a real browser', async ({ page }) => {
    await page.goto('/onboarding/level/');
    const dialog = page.getByRole('dialog', { name: 'Mở bằng trình duyệt để giữ được thành quả' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Vẫn học ở đây' }).click();
    await expect(dialog).toBeHidden();

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(dialog).toBeHidden();
  });
});
