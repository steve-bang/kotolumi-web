import { expect, test, type Page } from '@playwright/test';
import { listDocs, onboard, registerAccount, resetEmulators } from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

/** Runs the Auth emulator's fake Google popup: pick an existing account, or create a new one. */
async function googlePopup(page: Page, click: () => Promise<void>, existing: boolean) {
  const [popup] = await Promise.all([page.waitForEvent('popup'), click()]);
  await popup.waitForLoadState();
  if (existing) {
    // The emulator lists the accounts it already knows; the first one is the Google account.
    await popup.locator('main li, ul li').first().click();
  } else {
    await popup.getByText(/Add new account/i).click();
    await popup.getByText(/Auto-generate user information/i).click();
    // Depending on the emulator version the form submits itself or waits for the button.
    await popup
      .getByRole('button', { name: /Sign in with Google/i })
      .click({ timeout: 3000 })
      .catch(() => {});
  }
}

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
