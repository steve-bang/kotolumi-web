import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { firstUid, listDocs, onboard, readDoc, resetEmulators } from './helpers';

// The e2e build pins feature.real_life and real_life.unlock_all on (see package.json).

test.beforeEach(async () => {
  await resetEmulators();
});

async function openHub(page: Page) {
  await onboard(page);
  await page.getByRole('link', { name: 'Khám phá' }).click();
  await expect(page.getByRole('heading', { name: 'Nhật Bản đời thường', level: 1 })).toBeVisible();
}

test('hub lists the three groups with their progress and is accessible', async ({ page }) => {
  await openHub(page);
  await expect(page.getByRole('link', { name: /Biển hiệu/ })).toContainText('0 / 5');
  await expect(page.getByRole('link', { name: /Thực đơn/ })).toContainText('0 / 4');
  await expect(page.getByRole('link', { name: /Tên ga/ })).toContainText('0 / 4');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('sign situation: reveal both cards, continue, progress is saved', async ({ page }) => {
  await openHub(page);
  await page.getByRole('link', { name: /Biển hiệu/ }).click();
  await expect(page).toHaveURL(/\/real-life\/sign\/sign-1\/$/);
  await expect(page.getByText('Tình huống 1 / 5 · Ở ga tàu')).toBeVisible();

  const cards = page.getByRole('group', { name: 'Các biển trong tình huống' }).getByRole('button');
  await expect(cards.first()).toContainText('???');
  await cards.first().click();
  await expect(cards.first()).toContainText('でぐち · deguchi');
  await expect(cards.first()).toContainText('Cửa ra');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await expect(page).toHaveURL(/\/real-life\/sign\/sign-2\/$/);

  const uid = await firstUid();
  await expect.poll(() => listDocs(`users/${uid}/realLife`)).toEqual(['sign.1']);
  expect(await readDoc(`users/${uid}/realLife/sign.1`)).toMatchObject({
    status: { stringValue: 'done' },
  });
  // The words of the situation are now due for review like characters.
  await expect
    .poll(() => listDocs(`users/${uid}/items`))
    .toEqual(expect.arrayContaining(['rl.deguchi', 'rl.iriguchi']));
});

test('menu situation: wrong answer can be retried, then the result lists the words', async ({
  page,
}) => {
  await openHub(page);
  await page.goto('/real-life/menu/menu-1/');
  const pick = page.getByRole('radiogroup', { name: 'Chọn món' });
  const check = page.getByRole('button', { name: 'Kiểm tra đáp án' });
  await expect(check).toBeDisabled();

  await pick.getByRole('radio', { name: 'うどん' }).click();
  await check.click();
  await expect(page.getByText('Chưa đúng. Xem lại đề bài')).toContainText('Chưa đúng');

  await pick.getByRole('radio', { name: 'ラーメン' }).click();
  await expect(page.getByText('Chưa đúng. Xem lại đề bài')).toHaveCount(0);
  await check.click();
  await expect(page.getByRole('heading', { name: 'Đúng rồi, ラーメン!' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Từ mới' }).getByRole('listitem')).toHaveCount(4);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const uid = await firstUid();
  await expect.poll(() => listDocs(`users/${uid}/realLife`)).toEqual(['menu.1']);
  await page.getByRole('link', { name: 'Sang tình huống tiếp theo' }).click();
  await expect(page).toHaveURL(/\/real-life\/menu\/menu-2\/$/);
});

test('station situation finishes the group and returns to the hub', async ({ page }) => {
  await openHub(page);
  await page.goto('/real-life/station/station-4/');
  await expect(page.getByText('Tình huống 4 / 4')).toBeVisible();
  const options = page.getByRole('radiogroup', { name: 'Chọn ga' }).getByRole('radio');
  await expect(options).toHaveCount(3);
  await page.getByRole('radio', { name: '京都' }).click();
  await page.getByRole('button', { name: 'Kiểm tra đáp án' }).click();
  await expect(page.getByRole('heading', { name: /Đúng rồi, 京都/ })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('link', { name: 'Hoàn thành nhóm Tên ga' }).click();
  await expect(page).toHaveURL(/\/real-life\/$/);
  await expect(page.getByRole('link', { name: /Tên ga/ })).toContainText('1 / 4');
});

test('an unknown situation address shows the not-found page', async ({ page }) => {
  await onboard(page);
  await page.goto('/real-life/sign/sign-99/');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible();
});
