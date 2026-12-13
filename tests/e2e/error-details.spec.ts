import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { googlePopup, onboard, resetEmulators } from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

test('a failed Google sign-in shows copyable error details', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await onboard(page);
  await context.route('**/accounts:signInWithIdp**', (route) =>
    route.fulfill({
      status: 400,
      headers: { 'access-control-allow-origin': '*' },
      contentType: 'application/json',
      body: JSON.stringify({ error: { code: 400, message: 'OPERATION_NOT_ALLOWED' } }),
    }),
  );
  await page.goto('/login/');

  const google = page.getByRole('button', { name: 'Tiếp tục với Google' });
  await googlePopup(page, () => google.click(), false);

  await page.getByRole('button', { name: 'Xem chi tiết lỗi' }).click();
  const details = page.getByLabel('Chi tiết lỗi', { exact: true });
  await expect(details).toContainText('code: auth/operation-not-allowed');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole('button', { name: 'Sao chép lỗi' }).click();
  await expect(page.getByText('Đã sao chép chi tiết lỗi.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    'action: google-sign-in',
  );
});
