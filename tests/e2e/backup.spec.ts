import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import {
  firstUid,
  listDocs,
  onboard,
  readDoc,
  registerAccount,
  resetEmulators,
  seedProgress,
} from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

async function exportFile(page: import('@playwright/test').Page): Promise<string> {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải bản sao lưu' }).click();
  const d = await download;
  expect(d.suggestedFilename()).toMatch(/^boostjuku-\d{4}-\d{2}-\d{2}\.json$/);
  const path = await d.path();
  return readFile(path, 'utf8');
}

test('a guest can download a backup and sees the confirmation', async ({ page }) => {
  await onboard(page);
  await seedProgress(await firstUid());
  await page.goto('/account/backup/');
  await expect(page.getByText('Bạn chưa sao lưu lần nào')).toBeVisible();
  const text = await exportFile(page);
  const file = JSON.parse(text) as { schemaVersion: number; checksum: string };
  expect(file.schemaVersion).toBe(1);
  expect(file.checksum).toMatch(/^sha256:[0-9a-f]{64}$/);
  await expect(page.getByRole('heading', { name: 'Đã tạo bản sao lưu' })).toBeVisible();
});

test('a tampered or unrelated file is rejected and nothing changes', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedProgress(uid);
  await page.goto('/account/backup/');
  const text = await exportFile(page);
  await page.getByRole('button', { name: 'Xong' }).click();

  // Any edit to the data must break the checksum, even one that is still valid data.
  const parsed = JSON.parse(text) as { data: { profile: { dailyGoalMinutes: number } } };
  parsed.data.profile.dailyGoalMinutes += 1;
  const tampered = JSON.stringify(parsed);
  await page.getByTestId('backup-file').setInputFiles({
    name: 'x.json',
    mimeType: 'application/json',
    buffer: Buffer.from(tampered),
  });
  await expect(page.getByText('Tiến độ hiện tại của bạn chưa bị thay đổi')).toBeVisible();

  await page.getByRole('button', { name: 'Hủy' }).click();
  await page.getByTestId('backup-file').setInputFiles({
    name: 'x.json',
    mimeType: 'application/json',
    buffer: Buffer.from('not json'),
  });
  await expect(page.getByText('Tiến độ hiện tại của bạn chưa bị thay đổi')).toBeVisible();
  expect(await listDocs(`users/${uid}/progress`)).toEqual(['lesson.hira-k']);
});

test('a valid file shows a preview, and restoring brings progress back', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedProgress(uid);
  await page.goto('/account/backup/');
  const text = await exportFile(page);
  await page.getByRole('button', { name: 'Xong' }).click();

  // Lose the progress, then restore it from the file.
  await fetch(
    `http://127.0.0.1:8080/v1/projects/demo-kotolumi/databases/(default)/documents/users/${uid}/progress/lesson.hira-k`,
    { method: 'DELETE', headers: { Authorization: 'Bearer owner' } },
  );
  await page.reload();
  await page.getByTestId('backup-file').setInputFiles({
    name: 'kotolumi-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  });
  await expect(page.getByRole('heading', { name: 'Khôi phục tiến độ' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page
    .getByRole('button', { name: /^Khôi phục/ })
    .last()
    .click();
  await expect.poll(() => listDocs(`users/${uid}/progress`)).toContain('lesson.hira-k');
});

test('deleting the account needs the word XÓA and wipes the data', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedProgress(uid);
  await registerAccount(page, 'an@example.com');
  await page.goto('/account/delete/');
  const submit = page.getByRole('button', { name: 'Xóa tài khoản vĩnh viễn' });
  await expect(submit).toBeDisabled();
  await page.getByLabel('Để xác nhận, gõ XÓA').fill('xóa');
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect.poll(() => readDoc(`users/${uid}`), { timeout: 15_000 }).toBeNull();
  expect(await listDocs(`users/${uid}/progress`)).toEqual([]);
});

test('the backup page has no accessibility violations, including the file picker', async ({
  page,
}) => {
  await onboard(page);
  await page.goto('/account/backup/');
  await expect(page.getByLabel('Chọn tệp sao lưu để khôi phục')).toHaveCount(1);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
