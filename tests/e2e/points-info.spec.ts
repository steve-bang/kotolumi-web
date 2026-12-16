import { expect, test } from '@playwright/test';
import { onboard, resetEmulators } from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

test('the level label on Journey explains points and levels', async ({ page }) => {
  await onboard(page);
  await page.goto('/journey/');
  await page.getByRole('button', { name: /Cấp 1 · 0 điểm/ }).click();

  const dialog = page.getByRole('dialog', { name: 'Điểm và cấp' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Cấp 1', { exact: true })).toBeVisible();
  await expect(dialog.getByText('100 điểm nữa lên cấp 2')).toBeVisible();
  await expect(dialog.getByText('+30 điểm')).toBeVisible();
  await expect(dialog.getByText('+2 điểm')).toBeVisible();
  await expect(dialog.getByText('+3 điểm')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('the other label opens the same dialog and Đã hiểu closes it', async ({ page }) => {
  await onboard(page);
  await page.goto('/journey/');
  await page.getByRole('button', { name: /điểm nữa lên cấp 2/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Điểm và cấp' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Đã hiểu' }).click();
  await expect(dialog).toBeHidden();
});
