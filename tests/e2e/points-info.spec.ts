import { expect, test } from '@playwright/test';
import { firstUid, learnerToday, onboard, resetEmulators, seedDay } from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

// 240 points on one day: level 3, 60 points to level 4.
async function seed(page: import('@playwright/test').Page) {
  await onboard(page);
  const uid = await firstUid();
  await seedDay(uid, await learnerToday(uid), { lessons: 1, minutes: 20, points: 240 });
  await page.goto('/journey/');
}

test('the level label on Journey explains points and levels', async ({ page }) => {
  await seed(page);
  await page.getByRole('button', { name: /Cấp 3 · 240 điểm/ }).click();

  const dialog = page.getByRole('dialog', { name: 'Điểm và cấp' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('40/100 điểm của cấp này')).toBeVisible();
  await expect(dialog.getByText('60 điểm nữa lên cấp 4')).toBeVisible();
  await expect(dialog.getByText('+30 điểm')).toBeVisible();
  await expect(dialog.getByText('+2 điểm')).toBeVisible();
  await expect(dialog.getByText('+3 điểm')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('the other label opens the same dialog and Đã hiểu closes it', async ({ page }) => {
  await seed(page);
  await page.getByRole('button', { name: /60 điểm nữa lên cấp 4/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Điểm và cấp' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Đã hiểu' }).click();
  await expect(dialog).toBeHidden();
});
