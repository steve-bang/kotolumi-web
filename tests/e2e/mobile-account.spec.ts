import { expect, test } from '@playwright/test';
import { onboard, registerAccount, resetEmulators } from './helpers';

// The bottom bar has no Settings entry, so a phone needs another way to the account.
test.use({ viewport: { width: 360, height: 740 } });

test.beforeEach(async () => {
  await resetEmulators();
});

test('a signed-in learner reaches logout and delete from Home on a phone', async ({ page }) => {
  await onboard(page);
  await registerAccount(page, 'an@example.com');
  await page.goto('/home/');
  await page.getByRole('link', { name: 'Tài khoản và cài đặt' }).click();
  await page.getByRole('link', { name: /Tài khoản và dữ liệu/ }).click();
  await expect(page.getByRole('button', { name: 'Đăng xuất' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Xóa tài khoản' })).toBeVisible();
});

test('a guest can delete their data from a phone', async ({ page }) => {
  await onboard(page);
  await page.goto('/journey/');
  await page.getByRole('link', { name: 'Tài khoản và cài đặt' }).click();
  await page.getByRole('link', { name: 'Xóa dữ liệu của tôi' }).click();
  await page.getByLabel('Để xác nhận, gõ XÓA').fill('XÓA');
  await page.getByRole('button', { name: 'Xóa dữ liệu vĩnh viễn' }).click();
  await expect(page).toHaveURL(/\/$/);
});
