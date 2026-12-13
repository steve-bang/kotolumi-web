import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  answerQuiz,
  finishLearnStep,
  firstUid,
  LESSON_URL,
  listDocs,
  readDoc,
  resetEmulators,
  walkOnboardingToReady,
} from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

test('new learner starts from the landing page and the choices are saved', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => new URL(page.url()).pathname).toBe('/');
  await expect(page.getByRole('heading', { name: 'Học tiếng Nhật từ số 0 đến N5' })).toBeVisible();
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();

  // Step 1: level, with "new" recommended and preselected
  await expect(page.getByRole('list', { name: 'Bước 1 trên 5' })).toBeVisible();
  await expect(page.getByRole('radio', { name: /Mình mới hoàn toàn/ })).toBeChecked();
  await page.getByRole('radio', { name: /Mình đã học một ít/ }).click();
  await page.getByRole('link', { name: 'Tiếp tục' }).click();

  // Step 2: scripts (informational)
  await expect(page.getByRole('heading', { name: 'Tiếng Nhật có 3 loại chữ' })).toBeVisible();
  await page.getByRole('link', { name: 'Tiếp tục' }).click();

  // Step 3: goal, recommended preselected; pick 30
  await expect(page.getByRole('radio', { name: /15–20 phút/ })).toBeChecked();
  await page.getByRole('radio', { name: /30 phút/ }).click();
  await page.getByRole('link', { name: 'Tiếp tục' }).click();

  // Step 4: display, preview follows the switches
  await expect(page.getByText('watashi wa gakusei desu')).toBeVisible();
  await page.getByRole('switch', { name: 'Romaji' }).click();
  await expect(page.getByText('watashi wa gakusei desu')).toBeHidden();
  await page.getByRole('switch', { name: 'Furigana' }).click();
  await expect(page.locator('rt')).toHaveCount(0);
  await page.getByRole('link', { name: 'Tiếp tục' }).click();

  // Ready: plan reflects the answers
  await expect(page.getByRole('heading', { name: 'Bạn đã sẵn sàng!' })).toBeVisible();
  await expect(page.getByText('30 phút mỗi ngày')).toBeVisible();
  await expect(page.getByText('Romaji tắt · Furigana tắt')).toBeVisible();
  await page.getByRole('button', { name: 'Xem trang chủ trước' }).click();

  await expect(page).toHaveURL(/\/home\/$/);
  await expect(page.getByRole('heading', { name: 'Chào mừng bạn đến BoostJuku' })).toBeVisible();
  await expect(page.getByText('0', { exact: true })).toBeVisible();

  const uid = await firstUid();
  await expect.poll(async () => (await readDoc(`users/${uid}`))?.onboardedAt).toBeTruthy();
  const profile = await readDoc(`users/${uid}`);
  expect(profile).toMatchObject({
    level: { stringValue: 'some' },
    dailyGoalMinutes: { integerValue: '30' },
  });
});

test('skipping keeps the defaults and starts the first lesson', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();
  await page.getByRole('link', { name: 'Bỏ qua' }).click();
  await expect(page.getByText('15–20 phút mỗi ngày')).toBeVisible();
  await expect(page.getByText('Romaji bật · Furigana bật')).toBeVisible();
  await page.getByRole('button', { name: 'Bắt đầu bài đầu tiên' }).click();
  await expect(page).toHaveURL(/\/lesson\/lesson\.hira-k\/$/);
  await expect(page.getByRole('heading', { name: 'Hàng K: か き く け こ' })).toBeVisible();
});

test('back from a step returns to the previous one', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();
  await page.getByRole('link', { name: 'Quay lại' }).click();
  await expect(page.getByRole('heading', { name: 'Học tiếng Nhật từ số 0 đến N5' })).toBeVisible();
});

test('onboarded learner goes straight to Home; unfinished one is sent back', async ({ page }) => {
  await page.goto('/home/');
  await expect.poll(() => new URL(page.url()).pathname).toBe('/');

  await walkOnboardingToReady(page);
  await page.getByRole('button', { name: 'Xem trang chủ trước' }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  // The landing page itself never redirects; on a device that has learned before it offers Home.
  await page.goto('/');
  await page.getByRole('link', { name: 'Vào học tiếp' }).first().click();
  await expect(page).toHaveURL(/\/home\/$/);
});

test('a learner who finished onboarding is sent Home from every onboarding address', async ({
  page,
}) => {
  await walkOnboardingToReady(page);
  await page.getByRole('button', { name: 'Xem trang chủ trước' }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  for (const path of ['/onboarding/level/', '/onboarding/goal/', '/onboarding/ready/']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/home\/$/);
  }
});

test('the landing page is public: it signs nobody in, and the old welcome address leads to it', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Học tiếng Nhật từ số 0 đến N5' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Vào học tiếp' })).toHaveCount(0);
  await page.waitForTimeout(1500);
  expect(await listDocs('users')).toEqual([]);

  await page.goto('/onboarding/');
  await expect.poll(() => new URL(page.url()).pathname).toBe('/');
});

test('Back from the first lesson does not return to the onboarding summary', async ({ page }) => {
  await walkOnboardingToReady(page);
  await page.getByRole('button', { name: 'Bắt đầu bài đầu tiên' }).click();
  await expect(page).toHaveURL(/\/lesson\/lesson\.hira-k\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/home\/$/);
  await expect(page.getByRole('heading', { name: 'Bạn đã sẵn sàng!' })).toHaveCount(0);
});

test('first-run Home starts the first lesson', async ({ page }) => {
  await walkOnboardingToReady(page);
  await page.getByRole('button', { name: 'Xem trang chủ trước' }).click();
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();
  await expect(page).toHaveURL(/\/lesson\/lesson\.hira-k\/$/);
});

test('Home shows the lesson in progress and the roadmap follows progress', async ({ page }) => {
  await walkOnboardingToReady(page);
  await page.getByRole('button', { name: 'Bắt đầu bài đầu tiên' }).click();
  await finishLearnStep(page);
  await expect(page.getByText(/LUYỆN TẬP · CÂU 1 \/ 3/)).toBeVisible();
  const uid = await firstUid();
  await expect
    .poll(async () => (await readDoc(`users/${uid}/progress/lesson.hira-k`))?.stepIndex)
    .toBeTruthy();

  await page.goto('/home/');
  await expect(page.getByText('おかえりなさい')).toBeVisible();
  const bars = page.getByRole('list', { name: 'Các bước của bài học' });
  await expect(
    bars.getByRole('listitem').filter({ has: page.getByRole('img', { name: 'Đã xong' }) }),
  ).toHaveText('Học');
  await page.getByRole('link', { name: 'Tiếp tục học' }).click();
  await expect(page.getByText(/LUYỆN TẬP · CÂU 1 \/ 3/)).toBeVisible();

  await page.goto('/roadmap/');
  await expect(page.getByText('Đang học 50%')).toBeVisible();
  await expect(page.getByText('Xong bài trước để mở')).toBeVisible();
  await expect(page.getByText('Xong 2 bài trước để mở')).toBeVisible();
});

test('finishing the lesson updates Home goal, streak and the roadmap', async ({ page }) => {
  await walkOnboardingToReady(page);
  await page.getByRole('button', { name: 'Bắt đầu bài đầu tiên' }).click();
  await finishLearnStep(page);
  await answerQuiz(page);
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học!' })).toBeVisible();
  await expect(page.getByText(/Đã thêm 5 chữ vào hàng ôn tập.*sau 1 ngày/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Luyện tập ngay' })).toHaveAttribute(
    'href',
    /\/practice\/$/,
  );
  const uid = await firstUid();
  await expect
    .poll(async () => (await readDoc(`users/${uid}/progress/lesson.hira-k`))?.completedAt)
    .toBeTruthy();

  await page.getByRole('link', { name: 'Về lộ trình' }).click();
  await expect(page).toHaveURL(/\/roadmap\/$/);
  await expect(page.getByText('Hoàn thành', { exact: true })).toBeVisible();
  await expect(page.getByText('Sắp có')).toBeVisible(); // next lesson has no content yet
  await expect(page.getByRole('progressbar', { name: 'Tiến độ N5' })).toBeVisible();

  await page.goto('/home/');
  await expect(page.getByText('1 ngày liên tiếp')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Bạn đã học hết nội dung hiện có' }),
  ).toBeVisible();
  // With no lesson left, Home points at Practice instead of a dead-end roadmap.
  await page.getByRole('main').getByRole('link', { name: 'Luyện tập', exact: true }).click();
  await expect(page).toHaveURL(/\/practice\/$/);
});

test('roadmap lists all seven phases and opens an unlocked lesson', async ({ page }) => {
  await walkOnboardingToReady(page);
  await page.getByRole('button', { name: 'Xem trang chủ trước' }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  await page.goto('/roadmap/');
  for (const name of [
    'Hiragana Foundation',
    'Katakana & Pronunciation',
    'Basic Vocabulary',
    'Basic Grammar',
    'Kanji Foundation',
    'Reading & Listening',
    'N5 Comprehensive Preparation',
  ]) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
  await expect(page.getByText('Đã khóa · 25 bài')).toBeVisible();
  await expect(page.getByText('Đang biên soạn')).toHaveCount(3);
  await page.getByRole('link', { name: /か・き・く・け・こ/ }).click();
  await expect(page).toHaveURL(/\/lesson\/lesson\.hira-k\/$/);
});

test('onboarding and app screens have no accessibility violations', async ({ page }) => {
  const scan = async () => {
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(
      r.violations.map((v) => `${v.id}: ${v.nodes[0]?.html} ${v.nodes[0]?.any[0]?.message}`),
    ).toEqual([]);
  };
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Học tiếng Nhật từ số 0 đến N5' })).toBeVisible();
  await scan();
  for (const heading of [
    'Bạn đang ở đâu trên hành trình?',
    'Tiếng Nhật có 3 loại chữ',
    'Mỗi ngày bạn muốn học bao lâu?',
    'Chọn cách hiển thị',
    'Bạn đã sẵn sàng!',
  ]) {
    await page
      .getByRole('link', { name: /^(Bắt đầu học|Tiếp tục)$/ })
      .first()
      .click();
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    await scan();
  }
  await page.getByRole('button', { name: 'Xem trang chủ trước' }).click();
  await expect(page.getByRole('heading', { name: 'Chào mừng bạn đến BoostJuku' })).toBeVisible();
  await scan();
  await page.goto('/roadmap/');
  await expect(page.getByRole('heading', { name: 'Lộ trình học' })).toBeVisible();
  await scan();
  await page.goto(LESSON_URL);
});
