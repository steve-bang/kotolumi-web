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
  seedItems,
} from './helpers';

const KA_ROW = ['hira.ka', 'hira.ki', 'hira.ku', 'hira.ke', 'hira.ko'];
const PAST = '2026-12-01T00:00:00Z';
const FUTURE = '2099-01-01T00:00:00Z';

test.beforeEach(async () => {
  await resetEmulators();
});

test('review is empty before anything is learned', async ({ page }) => {
  await onboard(page);
  await page.goto('/review/');
  await expect(page.getByRole('heading', { name: 'Chưa có gì để ôn' })).toBeVisible();
  const first = page.getByRole('link', { name: 'Học bài đầu tiên' });
  // The link points at the roadmap until the roadmap has loaded; wait for its real target.
  await expect(first).toHaveAttribute('href', /\/lesson\/lesson\.hira-k\/?$/);
  await first.click();
  await expect(page).toHaveURL(/\/lesson\/lesson\.hira-k\/$/);
});

test('finishing a lesson puts its characters into the review queue', async ({ page }) => {
  await onboard(page);
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học!' })).toBeVisible();
  const uid = await firstUid();
  await expect.poll(() => listDocs(`users/${uid}/items`)).toHaveLength(5);
  const ka = await readDoc(`users/${uid}/items/hira.ka`);
  expect(ka).toMatchObject({ box: { integerValue: '1' }, algo: { stringValue: 'leitner' } });

  // Nothing is due yet. Review must not claim the learner has finished: they have not reviewed yet.
  await page.goto('/review/');
  await expect(page.getByRole('heading', { name: 'Chưa có mục nào đến hạn' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hôm nay bạn đã ôn xong' })).toHaveCount(0);
  await expect(page.getByText(/sau khoảng \d+ (giờ|ngày)/)).toBeVisible();
});

test('replaying a lesson does not reset an existing schedule', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, KA_ROW, FUTURE, { box: 4 });
  await page.goto('/lesson/lesson.hira-k/');
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học!' })).toBeVisible();
  await page.waitForTimeout(800);
  expect(await readDoc(`users/${uid}/items/hira.ka`)).toMatchObject({ box: { integerValue: '4' } });
});

test('a review session rates cards, reschedules them and records the run', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, KA_ROW.slice(0, 3), PAST);
  await page.goto('/review/');

  await expect(page.getByRole('progressbar', { name: 'Tiến độ phiên ôn' })).toBeVisible();
  await expect(page.getByText('0 / 3')).toBeVisible();
  // The answer is hidden until the learner asks for it, and cannot be rated before.
  await expect(page.getByText('Bạn nhớ được đến mức nào?')).toBeHidden();
  await page.getByRole('button', { name: 'Hiện đáp án' }).click();
  await expect(page.getByText('Bạn nhớ được đến mức nào?')).toBeVisible();
  // Button labels show the real next interval for a fresh card: today / 1 / 3 / 7 days.
  for (const t of ['Hôm nay', '1 ngày', '3 ngày', '7 ngày'])
    await expect(page.getByRole('button', { name: new RegExp(t) })).toBeVisible();

  await page.getByRole('button', { name: /^Lại/ }).click(); // first card comes back later
  await expect(page.getByText('0 / 3')).toBeVisible();
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Hiện đáp án' }).click();
    await page.getByRole('button', { name: /^Tốt/ }).click();
  }
  // The forgotten card came back at the end, so three rated 'good' finish the session.
  await expect(page.getByRole('heading', { name: 'Hôm nay bạn đã ôn xong' })).toBeVisible();
  // Two of three cards were remembered first time (the third was pressed "again"): 2 x 2 points.
  await expect(page.getByText('2 / 3 thẻ')).toBeVisible();
  await expect(page.getByText('+4', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Về trang chủ' })).toHaveAttribute(
    'href',
    /\/home\/$/,
  );

  await expect.poll(async () => (await listDocs(`users/${uid}/sessions`)).length).toBe(1);
  const items = await Promise.all(
    KA_ROW.slice(0, 3).map((c) => readDoc(`users/${uid}/items/${c}`)),
  );
  expect(
    items.every((i) => i?.box && (i.box as { integerValue: string }).integerValue === '2'),
  ).toBe(true);
  const sessionId = (await listDocs(`users/${uid}/sessions`))[0]!;
  expect(await readDoc(`users/${uid}/sessions/${sessionId}`)).toMatchObject({
    kind: { stringValue: 'review' },
    total: { integerValue: '3' },
    correct: { integerValue: '2' },
  });
  const days = await listDocs(`users/${uid}/days`);
  expect(await readDoc(`users/${uid}/days/${days[0]}`)).toMatchObject({
    reviews: { integerValue: '1' },
  });
});

test('Home shows how many items are due and opens the review', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  // Needs started progress to leave the first-run Home.
  await page.goto('/lesson/lesson.hira-k/');
  await finishLearnStep(page);
  await seedItems(uid, KA_ROW, PAST);
  await page.goto('/home/');
  await expect(page.getByText('5 mục cần ôn')).toBeVisible();
  await page.getByRole('link', { name: 'Ôn ngay' }).click();
  await expect(page).toHaveURL(/\/review\/$/);
  await expect(page.getByText('0 / 5')).toBeVisible();
});

test('tablet and desktop show the overview with stats and the filterable queue', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 860 });
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, KA_ROW.slice(0, 2), PAST);
  await seedItems(uid, ['hira.ku'], PAST, { lapses: 3 });
  await seedItems(uid, ['hira.ke'], FUTURE, { box: 5 });
  await page.goto('/review/');
  await expect(page.getByRole('heading', { name: 'Ôn tập' })).toBeVisible();
  await expect(page.getByText('3 mục đến hạn · khoảng 1 phút')).toBeVisible();
  await expect(page.getByText('Đã thuộc', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Mục khó 1/ }).click();
  await expect(
    page.getByRole('list', { name: 'Các mục đến hạn' }).getByRole('listitem'),
  ).toHaveCount(1);
  await expect(page.getByText('Chữ く · ku')).toBeVisible();
  await expect(page.getByText('Hiển thị 1 / 1 mục')).toBeVisible();
});

test('review screens pass the accessibility scan', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, KA_ROW.slice(0, 2), PAST);
  const scan = async () => {
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(
      r.violations.map((v) => `${v.id}: ${v.nodes[0]?.html} ${v.nodes[0]?.any[0]?.message}`),
    ).toEqual([]);
  };
  await page.goto('/review/');
  await expect(page.getByRole('button', { name: 'Hiện đáp án' })).toBeVisible();
  await scan();
  await page.getByRole('button', { name: 'Hiện đáp án' }).click();
  await scan();
});

test('leaving a review half-way still counts the day, its points and the rated cards', async ({
  page,
}) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(
    uid,
    ['hira.ka', 'hira.ki', 'hira.ku'],
    new Date(Date.now() - 3_600_000).toISOString(),
  );
  await page.goto('/review/');
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Hiện đáp án' }).click();
    await page.getByRole('button', { name: /^Tốt/ }).click();
  }
  await page.getByRole('link', { name: 'Thoát phiên ôn' }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  const today = await learnerToday(uid);
  await expect
    .poll(async () => (await readDoc(`users/${uid}/days/${today}`)) ?? {})
    .toMatchObject({
      reviews: { integerValue: '1' },
      points: { integerValue: '4' }, // two cards, two points each
    });
});

test('the review session has a page heading on phones', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, ['hira.ka'], new Date(Date.now() - 3_600_000).toISOString());
  await page.goto('/review/');
  await expect(page.getByRole('heading', { level: 1, name: 'Phiên ôn tập' })).toHaveCount(1);
});
