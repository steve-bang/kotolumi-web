import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { LESSON_URL, resetEmulators, walkOnboardingToReady } from './helpers';

const theme = (page: Page) => page.locator('html').getAttribute('data-theme');

/** Text/background pairs that keep the specified colour below AA (docs/color-system.md §9). */
const KNOWN_BELOW_AA = [
  '#ffffff on #1ca0b1', // primary button
  '#ffffff on #4ad1e2', // primary button, hover
  '#ffffff on #f87171', // danger button
  '#f87171 on #7f1d1d', // error message
  '#60a5fa on #1e3a8a', // info message
];

async function contrastAndOtherViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return violations.flatMap((v) =>
    v.nodes.flatMap((node) => {
      const data = node.any[0]?.data as { fgColor?: string; bgColor?: string } | undefined;
      const pair = `${data?.fgColor} on ${data?.bgColor}`;
      if (v.id === 'color-contrast' && KNOWN_BELOW_AA.includes(pair)) return [];
      return [`${v.id}: ${node.target.join(' ')} ${v.id === 'color-contrast' ? pair : ''}`];
    }),
  );
}

// Colour transitions would otherwise be measured half way.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.beforeEach(async () => {
  await resetEmulators();
});

test('should follow the system until the learner chooses, and remember the choice', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  expect(await theme(page)).toBe('dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await walkOnboardingToReady(page);
  await page.getByRole('button', { name: 'Xem trang chủ trước' }).click();
  await expect(page).toHaveURL(/\/home\//);
  await page.goto('/settings/');
  await page.getByRole('radio', { name: /^Tối/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0b1220');

  await page.reload();
  expect(await theme(page)).toBe('dark');
  await expect(page.getByRole('radio', { name: /^Tối/ })).toBeChecked();
  await page.goto('/terms/');
  expect(await theme(page)).toBe('dark');
});

test('should set the saved theme before the app has loaded', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kotolumi.theme', 'dark'));
  // Without the app's JavaScript only the inline head script can have set the attribute.
  await page.route('**/_next/static/**/*.js', (route) => route.abort());
  await page.goto('/');
  expect(await theme(page)).toBe('dark');
});

test('the main screens have no accessibility violations in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const found: Record<string, string[]> = {};
  const check = async (name: string) => {
    const result = await contrastAndOtherViolations(page);
    if (result.length > 0) found[name] = result;
  };

  await page.goto('/');
  await check('landing');
  await walkOnboardingToReady(page);
  // The button is disabled until the roadmap arrives, and disabled colours are exempt from AA.
  await expect(page.getByRole('button', { name: 'Xem trang chủ trước' })).toBeEnabled();
  await expect(page.locator('button:disabled')).toHaveCount(0);
  await check('ready');
  await page.getByRole('button', { name: 'Xem trang chủ trước' }).click();
  await expect(page).toHaveURL(/\/home\//);
  for (const path of [
    'home',
    'roadmap',
    'practice',
    'review',
    'journey',
    'settings',
    'real-life',
  ]) {
    await page.goto(`/${path}/`);
    await expect(page.getByRole('heading').first()).toBeVisible();
    await check(path);
  }
  await page.goto(LESSON_URL);
  await expect(page.getByRole('heading').first()).toBeVisible();
  await check('lesson');
  for (const path of ['login', 'register', 'terms']) {
    await page.goto(`/${path}/`);
    await expect(page.getByRole('heading').first()).toBeVisible();
    await check(path);
  }
  expect(found).toEqual({});
});
