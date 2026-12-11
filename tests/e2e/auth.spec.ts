import AxeBuilder from '@axe-core/playwright';
import { devices, expect, test } from '@playwright/test';
import {
  firstUid,
  latestActionLink,
  onboard,
  learnerToday,
  readDoc,
  seedDay,
  seedProgress,
  registerAccount,
  resetEmulators,
  TEST_PASSWORD,
} from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

test('registering keeps the guest uid and its progress', async ({ page }) => {
  await onboard(page);
  const guestUid = await firstUid();
  await registerAccount(page, 'an@example.com');
  await expect(page.getByRole('heading', { name: 'Xác minh email của bạn' })).toBeVisible();
  const profile = await readDoc(`users/${guestUid}`);
  expect(profile).not.toBeNull(); // same uid: nothing was copied or lost
});

test('the verification link marks the email as verified', async ({ page }) => {
  await onboard(page);
  await registerAccount(page, 'an@example.com');
  await page.goto(await latestActionLink('an@example.com', 'VERIFY_EMAIL'));
  await expect(page.getByRole('heading', { name: 'Email đã được xác minh' })).toBeVisible();
});

test('a wrong password shows a neutral message and counts attempts', async ({ page }) => {
  await onboard(page);
  await registerAccount(page, 'an@example.com');
  await page.getByRole('link', { name: 'Về trang chủ' }).click();
  await page.goto('/account/');
  await page.getByRole('button', { name: 'Đăng xuất' }).first().click();
  await page.waitForURL(/\/login\/$/);
  await page.getByLabel('Email', { exact: true }).fill('an@example.com');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('sai-mat-khau1');
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(page.getByText('Email hoặc mật khẩu chưa đúng. Bạn còn 2 lần thử.')).toBeVisible();
});

test('forgot password → reset → sign in with the new password', async ({ page }) => {
  await onboard(page);
  await registerAccount(page, 'an@example.com');
  await page.goto('/account/');
  await page.getByRole('button', { name: 'Đăng xuất' }).first().click();
  await page.waitForURL(/\/login\/$/);
  await page.getByRole('link', { name: 'Quên mật khẩu?' }).click();
  await page.getByLabel('Email', { exact: true }).fill('an@example.com');
  await page.getByRole('button', { name: 'Gửi liên kết đặt lại' }).click();
  await expect(page.getByRole('heading', { name: 'Kiểm tra hộp thư' })).toBeVisible();

  await page.goto(await latestActionLink('an@example.com', 'PASSWORD_RESET'));
  await page.getByLabel('Mật khẩu mới', { exact: true }).fill('matkhaumoi9');
  await page.getByLabel('Nhập lại mật khẩu', { exact: true }).fill('matkhaumoi9');
  await page.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  await expect(page.getByRole('heading', { name: 'Đã đổi mật khẩu' })).toBeVisible();

  await page.goto('/login/');
  await page.getByLabel('Email', { exact: true }).fill('an@example.com');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('matkhaumoi9');
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await page.waitForURL(/\/home\/$/);
});

test('a used reset link says it expired', async ({ page }) => {
  await onboard(page);
  await registerAccount(page, 'an@example.com');
  await page.goto('/forgot/');
  await page.getByLabel('Email', { exact: true }).fill('an@example.com');
  await page.getByRole('button', { name: 'Gửi liên kết đặt lại' }).click();
  await expect(page.getByRole('heading', { name: 'Kiểm tra hộp thư' })).toBeVisible();
  const link = await latestActionLink('an@example.com', 'PASSWORD_RESET');
  await page.goto(link);
  await page.getByLabel('Mật khẩu mới', { exact: true }).fill('matkhaumoi9');
  await page.getByLabel('Nhập lại mật khẩu', { exact: true }).fill('matkhaumoi9');
  await page.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  await expect(page.getByRole('heading', { name: 'Đã đổi mật khẩu' })).toBeVisible();
  await page.goto(link);
  await expect(page.getByRole('heading', { name: 'Liên kết đã hết hạn' })).toBeVisible();
});

test('login and register screens have no accessibility violations', async ({ page }) => {
  for (const path of ['/login/', '/register/', '/forgot/']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, path).toEqual([]);
  }
});

test('a returning learner can sign in from the welcome screen on a new device', async ({
  page,
  browser,
}) => {
  await onboard(page);
  await registerAccount(page, 'an@example.com');

  const other = await browser.newContext({ ...devices['Pixel 7'] });
  const p2 = await other.newPage();
  await p2.goto('/');
  await expect.poll(() => new URL(p2.url()).pathname).toBe('/');
  await p2.getByRole('link', { name: 'Đã có tài khoản? Đăng nhập' }).click();
  await expect(p2).toHaveURL(/\/login\/$/);
  await p2.getByLabel('Email', { exact: true }).fill('an@example.com');
  await p2.getByLabel('Mật khẩu', { exact: true }).fill(TEST_PASSWORD);
  await p2.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(p2).toHaveURL(/\/home\/$/);
  await other.close();
});

test('the "keep your progress" card is for guests only', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedProgress(uid);
  await seedDay(uid, await learnerToday(uid), { lessons: 1, minutes: 5, points: 30 });
  await page.goto('/journey/');
  await expect(page.getByRole('heading', { name: 'Giữ tiến độ của bạn' })).toBeVisible();

  await registerAccount(page, 'an@example.com');
  await page.goto('/journey/');
  await expect(page.getByRole('heading', { name: 'Hành trình của bạn' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Giữ tiến độ của bạn' })).toHaveCount(0);
});

test('an email link without its code says it is broken, not expired', async ({ page }) => {
  await page.goto('/auth/action/');
  await expect(page.getByRole('heading', { name: 'Liên kết không hợp lệ' })).toBeVisible();
  await expect(page.getByText('đã hết hạn')).toHaveCount(0);
});
