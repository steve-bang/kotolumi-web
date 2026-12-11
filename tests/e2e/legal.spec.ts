import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { listDocs, resetEmulators } from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

for (const [path, heading, other] of [
  ['/terms/', 'Điều khoản sử dụng', 'Chính sách quyền riêng tư'],
  ['/privacy/', 'Chính sách quyền riêng tư', 'Điều khoản sử dụng'],
] as const) {
  test(`${path} is a public page that signs nobody in and passes axe`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole('link', { name: other })).toBeVisible();
    // The table of contents jumps to a section that exists.
    await page.getByRole('navigation', { name: 'Nội dung' }).getByRole('link').first().click();
    await expect(page.locator(':target')).toBeVisible();
    await page.waitForTimeout(1200);
    expect(await listDocs('users')).toEqual([]);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
  });
}

test('the landing footer and the sign-up form link to both pages', async ({ page, context }) => {
  await page.goto('/');
  const footer = page.getByRole('navigation', { name: 'Liên kết cuối trang' });
  await expect(footer.getByRole('link', { name: 'Điều khoản' })).toHaveAttribute('href', '/terms/');
  await expect(footer.getByRole('link', { name: 'Chính sách quyền riêng tư' })).toHaveAttribute(
    'href',
    '/privacy/',
  );

  await page.goto('/register/');
  const terms = page.getByRole('link', { name: 'Điều khoản' });
  await expect(terms).toHaveAttribute('target', '_blank');
  const [popup] = await Promise.all([context.waitForEvent('page'), terms.click()]);
  await expect(popup).toHaveURL(/\/terms\/$/);
  // Following the link did not tick the consent box.
  await expect(page.getByRole('checkbox')).not.toBeChecked();
});
