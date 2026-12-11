import { expect, test } from '@playwright/test';
import {
  firstUid,
  learnerToday,
  onboard,
  resetEmulators,
  seedDay,
  seedItems,
  seedProgress,
} from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

// 320px with the root font doubled (what a learner with large text sees): nothing may scroll sideways.
test('pages do not scroll sideways at 320px with large text', async ({ page }) => {
  test.setTimeout(90_000);
  await onboard(page);
  const uid = await firstUid();
  await seedProgress(uid);
  await seedDay(uid, await learnerToday(uid), { lessons: 1, minutes: 5, points: 30 });
  await seedItems(
    uid,
    ['hira.ka', 'hira.ki', 'hira.ku', 'hira.ke', 'hira.ko'],
    new Date(Date.now() - 3_600_000).toISOString(),
  );
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript(() =>
    document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.fontSize = '200%';
    }),
  );
  for (const url of ['/home/', '/roadmap/', '/practice/', '/review/', '/journey/', '/real-life/']) {
    await page.goto(url);
    await expect(page.locator('nav[aria-label="Điều hướng chính"], main').first()).toBeVisible();
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sideways, `${url} scrolls sideways`).toBeLessThanOrEqual(1);
  }
});
