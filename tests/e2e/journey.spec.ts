import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  answerQuiz,
  finishLearnStep,
  firstUid,
  learnerToday,
  listDocs,
  onboard,
  readDoc,
  resetEmulators,
  seedDay,
  seedItems,
} from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

test('the journey starts empty and points at the first lesson', async ({ page }) => {
  await onboard(page);
  await page.goto('/journey/');
  await expect(
    page.getByRole('heading', { name: 'Hành trình của bạn bắt đầu từ đây' }),
  ).toBeVisible();
  const start = page.getByRole('link', { name: 'Bắt đầu bài đầu tiên' });
  await expect(start).toHaveAttribute('href', /\/lesson\/lesson\.hira-k\/?$/); // waits for the roadmap
  await start.click();
  await expect(page).toHaveURL(/\/lesson\/lesson\.hira-k\/$/);
});

test('finishing a lesson earns points and shows up on the journey', async ({ page }) => {
  await onboard(page);
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học!' })).toBeVisible();
  const uid = await firstUid();
  const today = await learnerToday(uid);
  await expect
    .poll(async () => (await readDoc(`users/${uid}/days/${today}`))?.points)
    .toEqual({
      integerValue: '30',
    });

  // Let the server's acknowledgement reach the client before reloading: a reload while the
  // increment is still unacknowledged would send it again (inherent to increment writes).
  await page.waitForTimeout(1500);
  await page.goto('/journey/');
  await expect(page.getByRole('heading', { name: 'Hành trình của bạn', level: 1 })).toBeVisible();
  await expect(page.getByText('Cấp 1 · 30 điểm')).toBeVisible();
  await expect(page.getByText('70 điểm nữa lên cấp 2')).toBeVisible();
  const overview = page.getByRole('region', { name: 'Tổng quan học tập' });
  await expect(overview.getByText('Bài đã hoàn thành').locator('..')).toContainText('1');
  await expect(overview.getByText('Chữ Hiragana đã học').locator('..')).toContainText('5');
  await expect(page.getByText('5 chữ đang học')).toBeVisible();
  const achievements = page.getByRole('region', { name: 'Thành tựu' });
  await expect(
    achievements.getByRole('listitem').filter({ hasText: 'Bài đầu tiên' }),
  ).toContainText('Đã mở khóa');
  await expect(
    achievements.getByRole('listitem').filter({ hasText: 'Chuỗi 3 ngày' }),
  ).toContainText('Chưa mở khóa · 1 / 3');
  await expect(page.getByRole('listitem', { name: /, có học$/ })).toHaveCount(1);
  await expect(page.getByText('Chuỗi 1 ngày · kỷ lục 1')).toBeVisible();
});

test('levels, streaks and achievements follow the recorded days', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  // Seven days in a row ending today: 7 lessons, 240 points, 130 minutes.
  const points = [30, 30, 30, 30, 30, 30, 60];
  for (let i = 0; i < 7; i++) {
    await seedDay(uid, await learnerToday(uid, i - 6), {
      lessons: 1,
      minutes: i === 6 ? 28 : 17,
      points: points[i]!,
    });
  }
  // Progress docs are what "lessons completed" counts.
  const doc = (code: string) =>
    fetch(
      `http://127.0.0.1:8080/v1/projects/demo-kotolumi/databases/(default)/documents/users/${uid}/progress/${code}`,
      {
        method: 'PATCH',
        headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            stepIndex: { integerValue: '0' },
            completedAt: { timestampValue: '2026-12-01T00:00:00Z' },
          },
        }),
      },
    );
  await doc('lesson.hira-k');
  await seedItems(uid, ['hira.ka', 'hira.ki'], '2099-01-01T00:00:00Z', { box: 5 });

  await page.goto('/journey/');
  await expect(page.getByText('Cấp 3 · 240 điểm')).toBeVisible();
  await expect(page.getByText('120 điểm nữa lên cấp 4')).toBeVisible();
  await expect(page.getByText('7 ngày đã học')).toBeVisible();
  await expect(page.getByText('Chuỗi 7 ngày · kỷ lục 7').first()).toBeVisible();
  await expect(page.getByText('2 giờ 10 phút')).toBeVisible();
  const items = page.getByRole('region', { name: 'Thành tựu' }).getByRole('listitem');
  for (const name of ['Bài đầu tiên', '100 điểm đầu tiên', 'Chuỗi 3 ngày', 'Chuỗi 7 ngày'])
    await expect(items.filter({ hasText: name })).toContainText('Đã mở khóa');
  await expect(items.filter({ hasText: 'Hiragana Master' })).toContainText(
    'Chưa mở khóa · 2 / 102',
  );
  await expect(items.filter({ hasText: 'Hoàn thành Phase 1' })).toContainText(
    'Chưa mở khóa · 1 / 35',
  );
  await expect(page.getByText('2 chữ đã thuộc · 0 đang học')).toBeVisible();
});

test('review and practice runs add points to the day', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, ['hira.ka'], '2026-12-01T00:00:00Z');
  await page.goto('/review/');
  await page.getByRole('button', { name: 'Hiện đáp án' }).click();
  await page.getByRole('button', { name: /^Tốt/ }).click();
  await expect(page.getByRole('heading', { name: 'Hôm nay bạn đã ôn xong' })).toBeVisible();
  const today = await learnerToday(uid);
  await expect
    .poll(async () => (await readDoc(`users/${uid}/days/${today}`))?.points)
    .toEqual({
      integerValue: '2',
    });
  expect((await listDocs(`users/${uid}/days`)).length).toBe(1);
});

test('the journey screens pass the accessibility scan', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedDay(uid, await learnerToday(uid), { lessons: 1, minutes: 7, points: 30 });
  await seedItems(uid, ['hira.ka'], '2099-01-01T00:00:00Z');
  await fetch(
    `http://127.0.0.1:8080/v1/projects/demo-kotolumi/databases/(default)/documents/users/${uid}/progress/lesson.hira-k`,
    {
      method: 'PATCH',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          stepIndex: { integerValue: '0' },
          completedAt: { timestampValue: '2026-12-01T00:00:00Z' },
        },
      }),
    },
  );
  await page.goto('/journey/');
  await expect(page.getByText('Cấp 1 · 30 điểm')).toBeVisible();
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
});
