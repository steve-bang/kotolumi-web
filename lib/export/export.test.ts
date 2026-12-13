import { describe, expect, it } from 'vitest';
import { canonicalJson, checksumOf } from './checksum';
import { backupFileName, createBackup, serializeBackup } from './export';
import { parseBackup } from './import';
import { mergeData } from './merge';
import { BACKUP_SCHEMA_VERSION, type BackupData } from './schema';
import { isEmptyData, summarize } from './summary';

const empty = (): BackupData => ({
  profile: {
    displayName: '',
    timeZone: 'Asia/Ho_Chi_Minh',
    scripts: ['hiragana'],
    level: 'new',
    dailyGoalMinutes: 20,
    display: { romaji: true, furigana: true, autoPronounce: false },
  },
  progress: {},
  items: {},
  days: {},
  sessions: [],
  realLife: {},
});

const sample = (): BackupData => ({
  ...empty(),
  profile: { ...empty().profile, displayName: 'An', onboardedAt: '2026-12-01T00:00:00.000Z' },
  progress: {
    'lesson.hira-a': {
      stepIndex: 0,
      correct: 8,
      total: 10,
      completedAt: '2026-12-02T00:00:00.000Z',
    },
  },
  items: {
    'hira.a': {
      box: 5,
      dueAt: '2027-01-01T00:00:00.000Z',
      lastReviewAt: '2026-12-02T00:00:00.000Z',
      reps: 5,
      lapses: 0,
    },
  },
  days: { '2026-12-02': { lessons: 1, reviews: 0, minutes: 7, points: 30 } },
  sessions: [
    { kind: 'review', total: 4, correct: 3, minutes: 2, finishedAt: '2026-12-02T01:00:00.000Z' },
  ],
});

const NOW = new Date('2026-12-10T11:41:00Z');

describe('backup file', () => {
  it('should round-trip through text and keep every field', async () => {
    const text = serializeBackup(await createBackup(sample(), NOW));
    const result = await parseBackup(text);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.file.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
      expect(result.file.exportedAt).toBe('2026-12-10T11:41:00.000Z');
      expect(canonicalJson(result.file.data)).toBe(canonicalJson(sample()));
    }
  });

  it('should name the file after the day', () => {
    expect(backupFileName('2026-12-10')).toBe('boostjuku-2026-12-10.json');
  });

  it('should refuse text that is not JSON or not a BoostJuku file', async () => {
    expect(await parseBackup('hello')).toEqual({ ok: false, reason: 'NOT_JSON' });
    expect(await parseBackup('{"a":1}')).toEqual({ ok: false, reason: 'NOT_BACKUP' });
    expect(await parseBackup('[]')).toEqual({ ok: false, reason: 'NOT_BACKUP' });
    expect(await parseBackup('null')).toEqual({ ok: false, reason: 'NOT_BACKUP' });
  });

  it('should detect an edited file by its checksum', async () => {
    const file = await createBackup(sample(), NOW);
    file.data.days['2026-12-02']!.points = 9999;
    expect(await parseBackup(JSON.stringify(file))).toEqual({ ok: false, reason: 'TAMPERED' });
  });

  it('should refuse a file written by a newer app version', async () => {
    const file = { ...(await createBackup(sample(), NOW)), schemaVersion: 99 };
    expect(await parseBackup(JSON.stringify(file))).toEqual({
      ok: false,
      reason: 'NEWER_VERSION',
    });
  });

  it('should refuse well-checksummed data that breaks the schema or the limits', async () => {
    const bad = sample();
    (bad.items['hira.a'] as { box: number }).box = 999;
    const file = await createBackup(sample(), NOW);
    const forged = { ...file, data: bad, checksum: (await createBackup(sample(), NOW)).checksum };
    expect((await parseBackup(JSON.stringify(forged))).ok).toBe(false);
  });

  it('should refuse a header with a BoostJuku id but a broken body as tampered', async () => {
    expect(await parseBackup('{"app":"kotolumi","schemaVersion":"x"}')).toEqual({
      ok: false,
      reason: 'TAMPERED',
    });
  });
});

describe('mergeData', () => {
  const guest = (): BackupData => ({
    ...empty(),
    progress: {
      'lesson.hira-a': {
        stepIndex: 0,
        correct: 10,
        total: 10,
        completedAt: '2026-12-05T00:00:00.000Z',
      },
      'lesson.hira-k': { stepIndex: 2 },
    },
    items: {
      'hira.a': {
        box: 2,
        dueAt: '2026-12-06T00:00:00.000Z',
        lastReviewAt: '2026-12-05T00:00:00.000Z',
        reps: 2,
        lapses: 1,
      },
      'hira.ka': {
        box: 1,
        dueAt: '2026-12-06T00:00:00.000Z',
        lastReviewAt: null,
        reps: 0,
        lapses: 0,
      },
    },
    days: {
      '2026-12-02': { lessons: 0, reviews: 2, minutes: 10, points: 5 },
      '2026-12-05': { lessons: 1, reviews: 0, minutes: 6, points: 30 },
    },
    sessions: [
      { kind: 'review', total: 4, correct: 3, minutes: 2, finishedAt: '2026-12-02T01:00:00.000Z' },
      {
        kind: 'practice',
        total: 5,
        correct: 5,
        minutes: 2,
        finishedAt: '2026-12-05T01:00:00.000Z',
      },
    ],
  });

  it('should keep the stronger lesson result and the higher box ("best")', () => {
    const merged = mergeData(sample(), guest(), 'best');
    expect(merged.progress['lesson.hira-a']).toMatchObject({ correct: 10 });
    expect(merged.progress['lesson.hira-k']).toEqual({ stepIndex: 2 });
    expect(merged.items['hira.a']!.box).toBe(5);
    expect(merged.items['hira.ka']!.box).toBe(1);
  });

  it('should keep the more recent result ("newest")', () => {
    const merged = mergeData(sample(), guest(), 'newest');
    expect(merged.progress['lesson.hira-a']).toMatchObject({ correct: 10 }); // completed later
    expect(merged.items['hira.a']!.box).toBe(2); // reviewed later in the guest copy
  });

  it('should take the larger figure for a shared day and add the other days', () => {
    const merged = mergeData(sample(), guest(), 'best');
    expect(merged.days['2026-12-02']).toEqual({ lessons: 1, reviews: 2, minutes: 10, points: 30 });
    expect(merged.days['2026-12-05']).toBeDefined();
  });

  it('should not duplicate a session present on both sides, and sort by time', () => {
    const merged = mergeData(sample(), guest(), 'best');
    expect(merged.sessions).toHaveLength(2);
    expect(merged.sessions.map((s) => s.finishedAt)).toEqual([
      '2026-12-02T01:00:00.000Z',
      '2026-12-05T01:00:00.000Z',
    ]);
  });

  it('should keep the base identity and settings, filling only blanks', () => {
    const base = { ...sample(), profile: { ...sample().profile, displayName: '' } };
    const other = {
      ...guest(),
      profile: { ...guest().profile, displayName: 'Guest', level: 'some' as const },
    };
    const merged = mergeData(base, other, 'best');
    expect(merged.profile.displayName).toBe('Guest');
    expect(merged.profile.level).toBe('new');
  });

  it('should be a no-op against empty data', () => {
    expect(mergeData(sample(), empty(), 'best')).toEqual(sample());
  });
});

describe('summarize', () => {
  it('should count finished lessons, mastered characters, points and the streak', () => {
    const data = sample();
    data.days['2026-12-01'] = { lessons: 1, reviews: 0, minutes: 5, points: 30 };
    data.days['2026-12-03'] = { lessons: 0, reviews: 1, minutes: 5, points: 10 };
    const s = summarize(data, { topBox: 5, freezePerWeek: 1, today: '2026-12-03' });
    expect(s).toEqual({ lessons: 1, mastered: 1, points: 70, streak: 3 });
  });
  it('should tell empty data apart', () => {
    expect(isEmptyData(empty())).toBe(true);
    expect(isEmptyData(sample())).toBe(false);
  });
});

describe('real-life progress in backups', () => {
  const seen = (at: string) => ({ lastSeenAt: at });

  it('should merge finished situations from both sides, keeping the later time', () => {
    const a = { ...empty(), realLife: { 'sign.1': seen('2026-12-01T00:00:00Z') } };
    const b = {
      ...empty(),
      realLife: { 'sign.1': seen('2026-12-05T00:00:00Z'), 'menu.1': seen('2026-12-02T00:00:00Z') },
    };
    const merged = mergeData(a, b, 'best');
    expect(Object.keys(merged.realLife).sort()).toEqual(['menu.1', 'sign.1']);
    expect(merged.realLife['sign.1']!.lastSeenAt).toBe('2026-12-05T00:00:00Z');
  });

  it('should not treat a learner with only real-life progress as empty', () => {
    expect(isEmptyData({ ...empty(), realLife: { 'sign.1': seen('2026-12-01T00:00:00Z') } })).toBe(
      false,
    );
  });

  it('should accept a file made before real-life existed', async () => {
    const file = await createBackup(empty(), new Date('2026-12-11T00:00:00Z'));
    const old = JSON.parse(serializeBackup(file)) as {
      data: Record<string, unknown>;
      checksum: string;
    };
    delete old.data.realLife;
    old.checksum = await checksumOf(old.data); // what an older app would have written
    const parsed = await parseBackup(JSON.stringify(old));
    expect(parsed.ok && parsed.file.data.realLife).toEqual({});
  });
});
