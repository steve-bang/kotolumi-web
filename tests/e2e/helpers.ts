import type { Page } from '@playwright/test';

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
  await page.getByRole('link', { name: 'Bắt đầu học' }).click();
  for (let i = 0; i < 4; i++) await page.getByRole('link', { name: 'Tiếp tục' }).click();
}
