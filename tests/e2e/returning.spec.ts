import { expect, test } from '@playwright/test';
import { listDocs, onboard, registerAccount, resetEmulators, googlePopup } from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

test('after signing out, the landing page offers a fresh start, not a dead "continue" link', async ({
  page,
}) => {
  await onboard(page);
  await registerAccount(page, 'an@example.com');
  await page.goto('/account/');
  await page.getByRole('button', { name: 'Đăng xuất' }).first().click();
  await page.waitForURL(/\/login\/$/);

  // The signed-out device holds a brand-new guest who has not onboarded here.
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Bắt đầu học' }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Vào học tiếp' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();
  await expect(page).toHaveURL(/\/onboarding\/level\/$/);
});

test('"continue" on the landing page opens Home for a learner who did onboard', async ({
  page,
}) => {
  await onboard(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Vào học tiếp' }).first().click();
  await expect(page).toHaveURL(/\/home\/$/);
});

test('landing never signs anyone in, even when it checks for a returning learner', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForTimeout(1500);
  expect(await listDocs('users')).toEqual([]);
});

test('a returning learner can sign in with Google from the login page', async ({ page }) => {
  // First visit: a guest turns into a Google account, then signs out.
  await onboard(page);
  await page.goto('/login/');
  await googlePopup(page, () => page.getByRole('button', { name: /Google/ }).click(), false);
  await page.waitForURL(/\/home\/$/);
  await page.goto('/account/');
  await page.getByRole('button', { name: 'Đăng xuất' }).first().click();
  await page.waitForURL(/\/login\/$/);

  // Later: a new guest chooses the same Google account. One popup is enough: the credential from
  // the failed link is reused, because a second popup opened after an await is blocked by browsers.
  let popups = 0;
  page.on('popup', () => popups++);
  await googlePopup(page, () => page.getByRole('button', { name: /Google/ }).click(), true);
  await page.waitForURL(/\/home\/$/);
  await expect(page.getByRole('heading', { name: 'Mục tiêu hôm nay' })).toBeVisible();
  expect(popups).toBe(1);
});

test('a first-time visitor who signs in with Google starts onboarding', async ({ page }) => {
  await page.goto('/login/');
  await googlePopup(page, () => page.getByRole('button', { name: /Google/ }).click(), false);
  await expect(page).toHaveURL(/\/onboarding\/level\/$/);
});
