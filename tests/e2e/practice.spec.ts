import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  firstUid,
  learnerToday,
  listDocs,
  onboard,
  readDoc,
  resetEmulators,
  seedItems,
} from './helpers';

const KA_ROW = ['hira.ka', 'hira.ki', 'hira.ku', 'hira.ke', 'hira.ko'];
const READING: Record<string, string> = { か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko' };
const FUTURE = '2099-01-01T00:00:00Z';

test.beforeEach(async () => {
  await resetEmulators();
});

async function openMode(page: Page, count: number) {
  await page.goto('/practice/');
  await page.getByRole('button', { name: 'Bắt đầu luyện' }).first().click();
  await page.getByRole('radio', { name: /Nhìn chữ, chọn cách đọc/ }).click();
  await page.getByRole('radio', { name: new RegExp(`^${count} câu`) }).click();
  await page.getByRole('button', { name: `Bắt đầu · ${count} câu` }).click();
}

/** Answers the visible "see the character, pick the reading" question; `wrong` picks a wrong one. */
async function answerRead(page: Page, wrong: boolean): Promise<string> {
  const ch = (await page
    .getByRole('region', { name: /NHÌN CHỮ/ })
    .locator('[lang="ja"]')
    .first()
    .textContent())!.trim();
  const right = READING[ch]!;
  const other = Object.values(READING).find((r) => r !== right)!;
  const group = page.getByRole('group', { name: 'Các đáp án' });
  const target = wrong ? other : right;
  // The wrong reading may not be among the four options of this question: pick any other one.
  const options = group.getByRole('button');
  const names = await options.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  const choice = wrong ? (names.find((n) => n !== right) ?? other) : target;
  await group.getByRole('button', { name: choice!, exact: true }).click();
  return ch;
}

test('practice says how many more characters are needed', async ({ page }) => {
  await onboard(page);
  await page.goto('/practice/');
  await expect(page.getByRole('heading', { name: 'Chưa đủ chữ để luyện' })).toBeVisible();
  await expect(page.getByText('Bạn đã học 0 / 5 chữ')).toBeVisible();
  await expect(page.getByText('Ngưỡng 5 chữ là giá trị cấu hình.')).toBeVisible();
  await page.getByRole('link', { name: 'Học tiếp bài hiện tại' }).click();
  await expect(page).toHaveURL(/\/lesson\/lesson\.hira-k\/$/);
});

test('a session scores answers, sends misses back to review and saves the run', async ({
  page,
}) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, KA_ROW, FUTURE, { box: 3 });
  await openMode(page, 5);

  await expect(page.getByRole('progressbar', { name: 'Tiến độ phiên luyện' })).toBeVisible();
  await expect(page.getByText('1 / 5')).toBeVisible();
  const missed = await answerRead(page, true);
  await expect(page.getByRole('status')).toContainText('Chưa đúng. Đáp án là');
  await expect(page.getByRole('status')).toContainText('Chữ này sẽ vào hàng ôn tập');
  await expect(page.getByText('Đáp án đúng', { exact: true })).toBeVisible();
  await expect(page.getByText('Bạn chọn', { exact: true })).toBeVisible();
  // One answer per question: the options are locked until the learner moves on.
  await expect(
    page.getByRole('group', { name: 'Các đáp án' }).getByRole('button').first(),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Tiếp tục' }).click();

  for (let i = 2; i <= 5; i++) {
    await expect(page.getByText(`${i} / 5`)).toBeVisible();
    await answerRead(page, false);
    await expect(page.getByRole('status')).toContainText('Chính xác!');
    await page.getByRole('button', { name: i === 5 ? 'Xem kết quả' : 'Tiếp tục' }).click();
  }

  await expect(page.getByText('4/5')).toBeVisible();
  await expect(page.getByText('80%', { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Chữ cần ôn' })).toContainText(READING[missed]!);

  // The missed character is due now, back in box 1 with a lapse; the others were left alone.
  const code = KA_ROW[Object.keys(READING).indexOf(missed)]!;
  await expect
    .poll(async () => (await readDoc(`users/${uid}/items/${code}`))?.box)
    .toEqual({ integerValue: '1' });
  expect(await readDoc(`users/${uid}/items/${code}`)).toMatchObject({
    lapses: { integerValue: '1' },
  });
  const untouched = KA_ROW.find((c) => c !== code)!;
  expect(await readDoc(`users/${uid}/items/${untouched}`)).toMatchObject({
    box: { integerValue: '3' },
  });

  await expect.poll(async () => (await listDocs(`users/${uid}/sessions`)).length).toBe(1);
  const id = (await listDocs(`users/${uid}/sessions`))[0]!;
  expect(await readDoc(`users/${uid}/sessions/${id}`)).toMatchObject({
    kind: { stringValue: 'practice' },
    total: { integerValue: '5' },
    correct: { integerValue: '4' },
  });

  // "Ôn 1 chữ ngay" lands on a review queue holding exactly that character.
  await page.getByRole('link', { name: 'Ôn 1 chữ ngay' }).click();
  await expect(page).toHaveURL(/\/review\/$/);
  await expect(page.getByText('0 / 1')).toBeVisible();
});

test('listening questions play a sound and show characters to choose from', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, KA_ROW, FUTURE);
  await page.goto('/practice/');
  await page.getByRole('button', { name: 'Bắt đầu luyện' }).first().click();
  await expect(page.getByRole('radio', { name: /Nghe và chọn chữ/ })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(page.getByRole('radio', { name: /^10 câu/ })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await page.getByRole('button', { name: 'Bắt đầu · 10 câu' }).click();
  await expect(page.getByRole('heading', { name: 'Bạn nghe thấy chữ nào?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Phát lại âm thanh' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Các đáp án' }).getByRole('button')).toHaveCount(4);
  await page.getByRole('link', { name: 'Thoát phiên luyện' }).click();
  await expect(page.getByRole('heading', { name: 'Luyện tập' })).toBeVisible();
});

test('the hub shows mastery, locked skills and the suggestion', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, KA_ROW.slice(0, 4), FUTURE);
  await seedItems(uid, ['hira.ko'], FUTURE, { box: 5 });
  await page.goto('/practice/');
  await expect(page.getByText('10 câu · khoảng 4 phút')).toBeVisible();
  await expect(page.getByText('Đã thuộc 1 / 5 chữ').first()).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Danh mục luyện tập' }).locator('[aria-disabled="true"]'),
  ).toHaveCount(4);
  await page.getByRole('button', { name: /Kana/ }).click();
  await expect(page.getByText('Câu hỏi chỉ lấy từ 5 chữ bạn đã học.')).toBeVisible();
});

test('practice screens pass the accessibility scan', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, KA_ROW, FUTURE);
  const scan = async () => {
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(
      r.violations.map((v) => `${v.id}: ${v.nodes[0]?.html} ${v.nodes[0]?.any[0]?.message}`),
    ).toEqual([]);
  };
  await page.goto('/practice/');
  await expect(page.getByRole('heading', { name: 'Luyện tập' })).toBeVisible();
  await scan();
  await page.getByRole('button', { name: 'Bắt đầu luyện' }).first().click();
  await expect(page.getByRole('radiogroup', { name: 'Kiểu luyện' })).toBeVisible();
  await scan();
  await page.getByRole('radio', { name: /Nhìn chữ/ }).click();
  await page.getByRole('radio', { name: /^5 câu/ }).click();
  await page.getByRole('button', { name: 'Bắt đầu · 5 câu' }).click();
  await expect(page.getByRole('group', { name: 'Các đáp án' })).toBeVisible();
  await scan();
  await answerRead(page, true);
  await scan();
});

test('leaving a practice run half-way still counts the day and the answers given', async ({
  page,
}) => {
  await onboard(page);
  const uid = await firstUid();
  await seedItems(uid, KA_ROW, FUTURE, { box: 3 });
  await openMode(page, 5);
  await answerRead(page, false); // one right answer, then leave
  await page.getByRole('link', { name: 'Thoát' }).first().click();
  const today = await learnerToday(uid);
  await expect
    .poll(async () => (await readDoc(`users/${uid}/days/${today}`)) ?? {})
    .toMatchObject({ reviews: { integerValue: '1' }, points: { integerValue: '3' } });
});
