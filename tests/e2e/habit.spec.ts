import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  firstUid,
  lastWeekStart,
  learnerToday,
  onboard,
  readDoc,
  resetEmulators,
  seedDay,
  seedItems,
  seedProgress,
  seedSession,
  setRules,
  shiftIso,
} from './helpers';

test.beforeEach(async () => {
  await resetEmulators();
});

async function scan(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
}

test('settings save the goal, study days, reminder time and switches', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await page.goto('/settings/');
  await expect(page.getByRole('heading', { name: 'Nhắc học và mục tiêu' })).toBeVisible();

  await page.getByRole('button', { name: /^30 phút/ }).click();
  await expect(page.getByRole('button', { name: /^30 phút/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect
    .poll(async () => (await readDoc(`users/${uid}`))?.dailyGoalMinutes)
    .toEqual({
      integerValue: '30',
    });

  // Defaults are Monday to Friday; add Saturday and remove Monday.
  await expect(page.getByRole('button', { name: 'Thứ hai' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: 'Thứ bảy' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await page.getByRole('button', { name: 'Thứ bảy' }).click();
  await page.getByRole('button', { name: 'Thứ hai' }).click();

  await page.getByLabel('Giờ nhắc học (giờ:phút)').fill('07:15');
  await page.getByRole('switch', { name: 'Bảo vệ chuỗi' }).click();
  await page.getByRole('switch', { name: 'Nhắc khi mở app' }).click();

  await expect
    .poll(async () => {
      const habit = (await readDoc(`users/${uid}`))?.habit as
        { mapValue: { fields: Record<string, Record<string, unknown>> } } | undefined;
      const f = habit?.mapValue.fields;
      if (!f) return null;
      return {
        days: (f.studyWeekdays!.arrayValue as { values: { integerValue: string }[] }).values.map(
          (v) => Number(v.integerValue),
        ),
        minute: f.reminderMinute!.integerValue,
        protect: f.streakProtection!.booleanValue,
        inApp: f.inAppReminder!.booleanValue,
      };
    })
    .toEqual({ days: [1, 2, 3, 4, 5], minute: '435', protect: false, inApp: false });

  // The email reminder needs an account: it is shown but cannot be switched on.
  await expect(page.getByRole('switch', { name: 'Nhắc qua email' })).toBeDisabled();

  // Still there after a reload.
  await page.reload();
  await expect(page.getByLabel('Giờ nhắc học (giờ:phút)')).toHaveValue('07:15');
  await expect(page.getByRole('switch', { name: 'Bảo vệ chuỗi' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
});

test('the calendar file repeats weekly on the chosen days', async ({ page }) => {
  await onboard(page);
  await page.goto('/settings/');
  await page.getByLabel('Giờ nhắc học (giờ:phút)').fill('20:30');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải lịch' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('boostjuku.ics');
  const text = await (await import('node:fs/promises')).readFile((await file.path())!, 'utf8');
  expect(text).toContain('BEGIN:VCALENDAR');
  expect(text).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR');
  expect(text).toMatch(/DTSTART;TZID=[A-Za-z_/]+:\d{8}T203000/);
  expect(text).toContain('BEGIN:VALARM');
});

for (const [permission, check] of [
  ['granted', async (page: Page) => expect(page.getByText('Đã bật')).toBeVisible()],
  [
    'denied',
    async (page: Page) => {
      await expect(
        page.getByRole('alert').filter({ hasText: 'Trình duyệt đang chặn' }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'Cho phép' })).toBeDisabled();
    },
  ],
] as const) {
  test(`notification permission "${permission}" is explained`, async ({ page }) => {
    await page.addInitScript((value) => {
      Object.defineProperty(Notification, 'permission', { get: () => value });
    }, permission);
    await onboard(page);
    await page.goto('/settings/');
    await check(page);
  });
}

test('notifications can be requested while still undecided', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Notification, 'permission', { get: () => 'default' });
  });
  await onboard(page);
  await page.goto('/settings/');
  await expect(page.getByRole('button', { name: 'Cho phép' })).toBeEnabled();
  await expect(page.getByRole('alert').filter({ hasText: 'Trình duyệt đang chặn' })).toBeHidden();
});

test('Home reminds the learner who has not studied today, unless switched off', async ({
  page,
}) => {
  await onboard(page);
  const uid = await firstUid();
  await seedProgress(uid);
  await seedDay(uid, await learnerToday(uid, -1), { lessons: 1, minutes: 7, points: 30 });
  await page.goto('/settings/');
  for (const name of ['Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy', 'Chủ nhật']) {
    const b = page.getByRole('button', { name });
    if ((await b.getAttribute('aria-pressed')) === 'false') await b.click();
  }
  await page.goto('/home/');
  await expect(page.getByText('Hôm nay bạn chưa học')).toBeVisible();
  // The only lesson is done, so the reminder must not send the learner to a lesson that is not there.
  await expect(page.getByText('Bắt đầu một bài ngắn nhé')).toHaveCount(0);
  await expect(page.getByText('Luyện tập hoặc ôn lại chữ đã học nhé')).toBeVisible();

  await page.goto('/settings/');
  const reminderSwitch = page.getByRole('switch', { name: 'Nhắc khi mở app' });
  await reminderSwitch.click();
  await expect(reminderSwitch).not.toBeChecked();
  await page.waitForTimeout(1500); // let the local cache persist before reloading
  await page.goto('/home/');
  await expect(page.getByRole('heading', { name: 'Mục tiêu hôm nay' })).toBeVisible();
  await expect(page.getByText('Hôm nay bạn chưa học')).toBeHidden();
});

test('a learner back after a break is welcomed once, with what is waiting', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedProgress(uid);
  await seedDay(uid, await learnerToday(uid, -5), { lessons: 1, minutes: 7, points: 30 });
  await seedItems(uid, ['hira.ka', 'hira.ki', 'hira.ku'], '2026-12-01T00:00:00Z');

  await page.goto('/home/');
  await expect(page).toHaveURL(/\/comeback\/$/);
  await expect(page.getByRole('heading', { name: 'Chào mừng bạn quay lại!' })).toBeVisible();
  await expect(page.getByText('Sau 5 ngày nghỉ')).toBeVisible();
  await expect(page.getByText('Hôm nay là ngày đầu của chuỗi mới.')).toBeVisible();
  await expect(page.getByText('3 chữ cần nhớ lại nhẹ nhàng.')).toBeVisible();
  // Every lesson with content is done in this scenario, so it points back at the roadmap.
  await expect(page.getByRole('link', { name: 'Tiếp tục lộ trình' })).toBeVisible();
  await scan(page);

  // Seen once for the day: Home no longer redirects.
  await page.goto('/home/');
  await expect(page.getByRole('heading', { name: 'Mục tiêu hôm nay' })).toBeVisible();
  await expect(page).toHaveURL(/\/home\/$/);

  await page.goto('/comeback/');
  await page.getByRole('link', { name: 'Khởi động 3 phút' }).click();
  await expect(page).toHaveURL(/\/review\/$/);
});

test('last week is summed up on Home and in the recap', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  const today = await learnerToday(uid);
  const start = lastWeekStart(today);
  await seedProgress(uid);
  await seedDay(uid, today, { lessons: 1, minutes: 5, points: 30 }); // keeps the learner "present"
  await seedDay(uid, start, { lessons: 1, minutes: 20, points: 30 }); // Monday
  await seedDay(uid, shiftIso(start, 2), { reviews: 1, minutes: 12, points: 10 }); // Wednesday
  await seedDay(uid, shiftIso(start, 6), { lessons: 2, minutes: 40, points: 60 }); // Sunday
  const noon = new Date(`${shiftIso(start, 1)}T05:00:00Z`);
  await seedSession(uid, { kind: 'practice', total: 10, correct: 8, finishedAt: noon });
  await seedSession(uid, { kind: 'review', total: 10, correct: 10, finishedAt: noon });
  await seedItems(uid, ['hira.ka'], '2099-01-01T00:00:00Z', { box: 5 });
  await seedItems(uid, ['hira.ki'], '2099-01-01T00:00:00Z', { lapses: 3 });

  await page.goto('/home/');
  await page.getByRole('link', { name: 'Xem', exact: true }).click();
  await expect(page).toHaveURL(/\/recap\/$/);
  await expect(page.getByRole('heading', { name: 'Một tuần khá tốt!' })).toBeVisible();
  const days = page.getByRole('region', { name: 'Số ngày học' });
  await expect(days).toContainText('3');
  await expect(days).toContainText('72 phút học');
  await expect(page.getByText('90%')).toBeVisible();
  await expect(page.getByText('+100')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Điểm sáng' })).toContainText(
    'bạn đã thuộc chắc か',
  );
  await expect(page.getByRole('region', { name: 'Điểm sáng' })).toContainText('き hay bị nhầm.');
  await expect(page.getByRole('region', { name: 'Mục tiêu tuần sau' })).toContainText(
    '5 ngày · 20 phút mỗi ngày',
  );
  await scan(page);
  await page.getByRole('link', { name: /^Ôn/ }).click();
  await expect(page).toHaveURL(/\/review\/$/);

  // Opened once: Home stops offering it.
  await page.goto('/home/');
  await expect(page.getByRole('heading', { name: 'Mục tiêu hôm nay' })).toBeVisible();
  await expect(page.getByText('Tổng kết tuần qua đã sẵn sàng')).toBeHidden();
});

test('settings pass the accessibility scan', async ({ page }) => {
  await onboard(page);
  await page.goto('/settings/');
  await expect(page.getByRole('heading', { name: 'Nhắc học và mục tiêu' })).toBeVisible();
  await scan(page);
});

test('Back in settings returns to the page the learner came from', async ({ page }) => {
  await onboard(page);
  const uid = await firstUid();
  await seedProgress(uid);
  await seedDay(uid, await learnerToday(uid), { lessons: 1, minutes: 5, points: 30 });
  await page.goto('/journey/');
  await page.getByRole('link', { name: 'Mở cài đặt' }).click();
  await expect(page).toHaveURL(/\/settings\/$/);
  await page.getByRole('link', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(/\/journey\/$/);
});

test('a recap of a week without lessons talks about the past week', async ({ page }) => {
  await onboard(page);
  await page.goto('/recap/');
  await expect(page.getByRole('heading', { name: 'Tuần qua chưa có buổi học nào' })).toBeVisible();
});

test('saving a setting shows a confirmation toast that goes away by itself', async ({ page }) => {
  await onboard(page);
  await page.goto('/settings/');
  await page.getByRole('button', { name: /^30 phút/ }).click();
  const toast = page.getByRole('status').filter({ hasText: 'Đã lưu mục tiêu mới' });
  await expect(toast).toBeVisible();
  await expect(toast).toBeHidden({ timeout: 8000 });
});

test('the 404 page offers Home and the roadmap', async ({ page }) => {
  await page.goto('/khong-co-trang-nay/');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang này' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Về trang chủ' })).toHaveAttribute('href', '/home/');
  await expect(page.getByRole('link', { name: 'Xem lộ trình' })).toHaveAttribute(
    'href',
    '/roadmap/',
  );
  await scan(page);
});

test('a write the server rejects is reported on every screen, and can be dismissed', async ({
  page,
}) => {
  await onboard(page);
  await page.goto('/settings/');
  await expect(page.getByRole('heading', { name: 'Nhắc học và mục tiêu' })).toBeVisible();
  try {
    await setRules(
      'rules_version = "2"; service cloud.firestore { match /{d=**} { allow read; } }',
    );
    await page.getByRole('button', { name: /^30 phút/ }).click();
    const banner = page.getByRole('alert').filter({ hasText: 'Chưa lưu được tiến độ' });
    await expect(banner).toBeVisible();
    await expect(page.getByText('Đã lưu mục tiêu mới')).toBeHidden(); // never "saved" after a failure
    await page
      .getByRole('link', { name: /Hành trình/ })
      .first()
      .click();
    await expect(banner).toBeVisible(); // still there on another screen
    await scan(page);
    await banner.getByRole('button', { name: 'Đóng' }).click();
    await expect(banner).toBeHidden();
  } finally {
    await setRules();
  }
});
