import { expect, type Page } from '@playwright/test';

export const LESSON_URL = '/lesson/lesson.hira-k/';
const FIRESTORE = 'http://127.0.0.1:8080/emulator/v1/projects/demo-kotolumi/databases/(default)';

export async function resetEmulators() {
  await fetch(`${FIRESTORE}/documents`, { method: 'DELETE' });
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-kotolumi/accounts', {
    method: 'DELETE',
  });
}

/** Reads a document straight from the emulator, bypassing rules (owner token). */
export async function readDoc(path: string): Promise<Record<string, unknown> | null> {
  const res = await fetch(
    `http://127.0.0.1:8080/v1/projects/demo-kotolumi/databases/(default)/documents/${path}`,
    {
      headers: { Authorization: 'Bearer owner' },
    },
  );
  if (res.status === 404) return null;
  const json = (await res.json()) as { fields?: Record<string, unknown> };
  return json.fields ?? {};
}

export async function listDocs(path: string): Promise<string[]> {
  const res = await fetch(
    `http://127.0.0.1:8080/v1/projects/demo-kotolumi/databases/(default)/documents/${path}`,
    {
      headers: { Authorization: 'Bearer owner' },
    },
  );
  const json = (await res.json()) as { documents?: { name: string }[] };
  return (json.documents ?? []).map((d) => d.name.split('/').pop()!);
}

export async function firstUid(): Promise<string> {
  const ids = await listDocs('users');
  if (ids.length === 0) throw new Error('no user document yet');
  return ids[0]!;
}

export async function finishLearnStep(page: Page) {
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Chữ tiếp theo' }).click();
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
}

const ANSWERS = ['か', 'く', 'け'];
export async function answerQuiz(page: Page, count = ANSWERS.length) {
  for (let i = 0; i < count; i++) {
    await page.getByRole('button', { name: new RegExp(`^${ANSWERS[i]}`) }).click();
    await page
      .getByRole('button', { name: i === ANSWERS.length - 1 ? 'Hoàn thành' : 'Tiếp tục' })
      .click();
  }
}

/** Walks the whole onboarding with the defaults and lands on the Ready screen. */
export async function walkOnboardingToReady(page: Page) {
  await page.goto('/');
  await page.getByRole('link', { name: 'Bắt đầu học' }).first().click();
  // Wait for each step: clicking again before it renders presses the same link twice.
  for (const next of ['scripts', 'goal', 'display', 'ready']) {
    await page.getByRole('link', { name: 'Tiếp tục' }).click();
    await expect(page).toHaveURL(new RegExp(`/onboarding/${next}/`));
  }
}

const DOCS = 'http://127.0.0.1:8080/v1/projects/demo-kotolumi/databases/(default)/documents';

/** Writes SRS items straight into the emulator (bypassing rules) with the given due time. */
export async function seedItems(
  uid: string,
  codes: string[],
  dueAt: string,
  over: { box?: number; lapses?: number } = {},
) {
  for (const code of codes) {
    const res = await fetch(`${DOCS}/users/${uid}/items/${code}`, {
      method: 'PATCH',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          algo: { stringValue: 'leitner' },
          box: { integerValue: String(over.box ?? 1) },
          dueAt: { timestampValue: dueAt },
          lastReviewAt: { nullValue: null },
          reps: { integerValue: '0' },
          lapses: { integerValue: String(over.lapses ?? 0) },
        },
      }),
    });
    if (!res.ok) throw new Error(`seed ${code}: ${res.status}`);
  }
}

/** Finishes onboarding with defaults and lands on Home. */
export async function onboard(page: Page) {
  await walkOnboardingToReady(page);
  await page.getByRole('button', { name: 'Xem trang chủ trước' }).click();
  await page.waitForURL(/\/home\/$/);
}

/** yyyy-MM-dd today for the learner's own time zone (as stored in their profile). */
export async function learnerToday(uid: string, offsetDays = 0): Promise<string> {
  const profile = await readDoc(`users/${uid}`);
  const timeZone = (profile?.timeZone as { stringValue: string }).stringValue;
  const at = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(at);
}

/** Writes a day record straight into the emulator (bypassing rules). */
export async function seedDay(
  uid: string,
  day: string,
  v: { lessons?: number; reviews?: number; minutes?: number; points?: number },
) {
  const fields = Object.fromEntries(
    Object.entries(v).map(([k, n]) => [k, { integerValue: String(n) }]),
  );
  const res = await fetch(
    `http://127.0.0.1:8080/v1/projects/demo-kotolumi/databases/(default)/documents/users/${uid}/days/${day}`,
    {
      method: 'PATCH',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    },
  );
  if (!res.ok) throw new Error(`seed day ${day}: ${res.status}`);
}

const REST = 'http://127.0.0.1:8080/v1/projects/demo-kotolumi/databases/(default)/documents';
const OWNER = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };

/** Marks a lesson completed straight in the emulator (what "lessons done" and Home read). */
export async function seedProgress(uid: string, lessonCode = 'lesson.hira-k') {
  const res = await fetch(`${REST}/users/${uid}/progress/${lessonCode}`, {
    method: 'PATCH',
    headers: OWNER,
    body: JSON.stringify({
      fields: {
        stepIndex: { integerValue: '0' },
        completedAt: { timestampValue: '2026-12-01T00:00:00Z' },
      },
    }),
  });
  if (!res.ok) throw new Error(`seed progress: ${res.status}`);
}

/** Adds a finished run with a chosen finish time. */
export async function seedSession(
  uid: string,
  s: { kind: 'review' | 'practice'; total: number; correct: number; finishedAt: Date },
) {
  const res = await fetch(`${REST}/users/${uid}/sessions`, {
    method: 'POST',
    headers: OWNER,
    body: JSON.stringify({
      fields: {
        kind: { stringValue: s.kind },
        total: { integerValue: String(s.total) },
        correct: { integerValue: String(s.correct) },
        minutes: { integerValue: '3' },
        finishedAt: { timestampValue: s.finishedAt.toISOString() },
      },
    }),
  });
  if (!res.ok) throw new Error(`seed session: ${res.status}`);
}

/** Monday (yyyy-MM-dd) of last week for a given local "today". */
export function lastWeekStart(today: string): string {
  const d = new Date(`${today}T00:00:00Z`);
  const weekday = (d.getUTCDay() + 6) % 7;
  return new Date(d.getTime() - (weekday + 7) * 86_400_000).toISOString().slice(0, 10);
}

export function shiftIso(day: string, delta: number): string {
  return new Date(new Date(`${day}T00:00:00Z`).getTime() + delta * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

const AUTH = 'http://127.0.0.1:9099/emulator/v1/projects/demo-kotolumi';

/** The newest out-of-band action link the Auth emulator "emailed" to an address. */
export async function latestActionLink(email: string, requestType: string): Promise<string> {
  const res = await fetch(`${AUTH}/oobCodes`);
  const json = (await res.json()) as {
    oobCodes: { email: string; requestType: string; oobLink: string }[];
  };
  const hit = json.oobCodes
    .filter((c) => c.email === email && c.requestType === requestType)
    .at(-1);
  if (!hit) throw new Error(`no ${requestType} email for ${email}`);
  // The emulator builds the link against its own host; the app handles it on the hosting origin.
  const url = new URL(hit.oobLink);
  return `/auth/action/?${url.searchParams.toString()}`;
}

export const TEST_PASSWORD = 'matkhau123';

/** Creates an account on the guest session through the Register screen. */
export async function registerAccount(page: Page, email: string, password = TEST_PASSWORD) {
  await page.goto('/register/');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  // The native checkbox is visually hidden behind its styled box: click the label's start.
  await page.locator('label', { hasText: 'Tôi đồng ý' }).click({ position: { x: 6, y: 10 } });
  await page.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await page.waitForURL(/\/verify\/$/);
}

const RULES_URL = 'http://127.0.0.1:8080/emulator/v1/projects/demo-kotolumi:securityRules';

/** Replaces the emulator's Firestore rules. Pass nothing to restore the project's real rules. */
export async function setRules(source?: string) {
  const { readFileSync } = await import('node:fs');
  const body = source ?? readFileSync('firebase/firestore.rules', 'utf8');
  const res = await fetch(RULES_URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: body }] } }),
  });
  if (!res.ok) throw new Error(`setRules failed: ${res.status}`);
}

/** Runs the Auth emulator's fake Google popup: pick an existing account, or create a new one. */
export async function googlePopup(page: Page, click: () => Promise<void>, existing: boolean) {
  const [popup] = await Promise.all([page.waitForEvent('popup'), click()]);
  await popup.waitForLoadState();
  if (existing) {
    // The emulator lists the accounts it already knows; the first one is the Google account.
    await popup.locator('main li, ul li').first().click();
  } else {
    await popup.getByText(/Add new account/i).click();
    await popup.getByText(/Auto-generate user information/i).click();
    // Depending on the emulator version the form submits itself or waits for the button.
    await popup
      .getByRole('button', { name: /Sign in with Google/i })
      .click({ timeout: 3000 })
      .catch(() => {});
  }
}
