import { createHash } from 'node:crypto';
import {
  lessonSchema,
  realLifeGroupSchema,
  REAL_LIFE_INDEX_GROUP,
  roadmapSchema,
  type CharIndex,
  type Lesson,
  type Manifest,
  type RealLifeGroup,
  type Roadmap,
} from './schema';

export interface BuiltFile {
  path: string; // relative to public/, starts with content/
  body: string;
}

export interface RawContent {
  lessons: { file: string; json: string }[];
  roadmap: string;
  /** content/real-life/*.json; omitted when there is none. */
  realLife?: { file: string; json: string }[];
}

function parseLessons(raw: RawContent['lessons']): Lesson[] {
  const lessons = raw.map(({ file, json }) => {
    const parsed = lessonSchema.safeParse(JSON.parse(json));
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
      throw new Error(`Invalid lesson ${file}: ${issues}`);
    }
    if (file !== `${parsed.data.code}.json`) {
      throw new Error(`File ${file} must be named ${parsed.data.code}.json`);
    }
    return parsed.data;
  });
  const codes = lessons.map((l) => l.code);
  const dupe = codes.find((c, i) => codes.indexOf(c) !== i);
  if (dupe) throw new Error(`Duplicate lesson code: ${dupe}`);
  return lessons.sort((a, b) => a.code.localeCompare(b.code));
}

function parseRealLife(raw: NonNullable<RawContent['realLife']>): RealLifeGroup[] {
  const groups = raw.map(({ file, json }) => {
    const parsed = realLifeGroupSchema.safeParse(JSON.parse(json));
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
      throw new Error(`Invalid real-life group ${file}: ${issues}`);
    }
    if (file !== `${parsed.data.code}.json`) {
      throw new Error(`File ${file} must be named ${parsed.data.code}.json`);
    }
    return parsed.data;
  });
  const seen = new Map<string, string>(); // word code -> group
  for (const g of groups) {
    for (const w of g.words) {
      const owner = seen.get(w.code);
      if (owner) throw new Error(`Word ${w.code} is in both "${owner}" and "${g.code}"`);
      seen.set(w.code, g.code);
    }
  }
  const orders = groups.map((g) => g.order);
  if (new Set(orders).size !== orders.length) throw new Error('Real-life groups share an order');
  return groups.sort((a, b) => a.order - b.order);
}

function parseRoadmap(json: string, lessons: Lesson[]): Roadmap {
  const parsed = roadmapSchema.safeParse(JSON.parse(json));
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid roadmap: ${issues}`);
  }
  const roadmap = parsed.data;
  const byCode = new Map(lessons.map((l) => [l.code, l]));
  const seen = new Set<string>();

  for (const phase of roadmap.phases) {
    for (const unit of phase.units) {
      for (const entry of unit.lessons) {
        if (seen.has(entry.code)) throw new Error(`Roadmap lists ${entry.code} twice`);
        seen.add(entry.code);
        const file = byCode.get(entry.code);
        if (file && !entry.steps) {
          throw new Error(`Roadmap entry ${entry.code} has content but no "steps" labels`);
        }
        if (!file && entry.steps) {
          throw new Error(`Roadmap entry ${entry.code} declares steps but has no lesson file`);
        }
        if (file && entry.steps) {
          const labels = file.steps.map((s) => s.label);
          if (JSON.stringify(labels) !== JSON.stringify(entry.steps)) {
            throw new Error(
              `Roadmap steps for ${entry.code} (${entry.steps.join(', ')}) differ from lesson file (${labels.join(', ')})`,
            );
          }
        }
      }
    }
    const listed = phase.units.reduce((n, u) => n + u.lessons.length, 0);
    if (phase.plannedLessons !== null && listed > phase.plannedLessons) {
      throw new Error(
        `${phase.code} lists ${listed} lessons but plans only ${phase.plannedLessons}`,
      );
    }
  }
  const orphan = lessons.find((l) => !seen.has(l.code));
  if (orphan) throw new Error(`Lesson ${orphan.code} is not in the roadmap`);
  return roadmap;
}

/**
 * Quiz options must be characters the learner has met: taught by this lesson or by one earlier on
 * the roadmap. The glyph shown on an option must be the glyph the lesson taught under that code.
 */
function checkQuizOptions(lessons: Lesson[], roadmap: Roadmap) {
  const byCode = new Map(lessons.map((l) => [l.code, l]));
  const taught = new Map<string, { ch: string; romaji: string; hint: string }>(); // item code -> text
  for (const phase of roadmap.phases) {
    for (const unit of phase.units) {
      for (const entry of unit.lessons) {
        const lesson = byCode.get(entry.code);
        if (!lesson) continue;
        for (const step of lesson.steps) {
          if (step.kind === 'learn') for (const c of step.chars) taught.set(c.code, c);
        }
        for (const step of lesson.steps) {
          if (step.kind !== 'quiz') continue;
          for (const q of step.questions) {
            for (const o of q.options) {
              if (o.decoy) {
                const right = taught.get(q.answer)?.[q.optionShows];
                if (right === undefined || right === o.ch) {
                  throw new Error(
                    `Lesson ${lesson.code}: decoy ${o.code} in ${q.code} must differ from the right answer`,
                  );
                }
                continue;
              }
              if (!taught.has(o.code)) {
                throw new Error(
                  `Lesson ${lesson.code}: option ${o.code} in ${q.code} is not taught in this or an earlier lesson`,
                );
              }
              const expected = taught.get(o.code)![q.optionShows];
              if (expected !== o.ch) {
                throw new Error(
                  `Lesson ${lesson.code}: option ${o.code} in ${q.code} shows "${o.ch}" but the lesson taught "${expected}"`,
                );
              }
            }
          }
        }
      }
    }
  }
}

function buildCharIndex(lessons: Lesson[], groups: RealLifeGroup[]): CharIndex {
  const chars: CharIndex['chars'] = {};
  for (const lesson of lessons) {
    const group = lesson.unit.split(' · ')[0]!;
    for (const step of lesson.steps) {
      if (step.kind !== 'learn') continue;
      for (const c of step.chars) {
        if (chars[c.code]) throw new Error(`Character ${c.code} is taught by two lessons`);
        chars[c.code] = {
          ch: c.ch,
          romaji: c.romaji,
          hint: c.hint,
          example: c.example,
          audio: c.audio,
          group,
          kind: lesson.itemKind,
          lesson: lesson.code,
        };
      }
    }
  }
  // Real-life words are reviewed like characters: the card shows the sign, then reading + meaning.
  for (const g of groups) {
    for (const w of g.words) {
      if (chars[w.code]) throw new Error(`Word ${w.code} clashes with a character code`);
      chars[w.code] = {
        ch: w.ch,
        romaji: w.reading === w.ch ? w.romaji : `${w.reading} · ${w.romaji}`,
        hint: w.meaning,
        example: w.meaning,
        group: REAL_LIFE_INDEX_GROUP,
        kind: 'word',
        lesson: g.code,
      };
    }
  }
  return { schemaVersion: 1, chars };
}

/** Pure: raw JSON in, validated files + manifest out. Throws on invalid content. */
export function buildContent(raw: RawContent): BuiltFile[] {
  const lessons = parseLessons(raw.lessons);
  const roadmap = parseRoadmap(raw.roadmap, lessons);
  checkQuizOptions(lessons, roadmap);
  const groups = parseRealLife(raw.realLife ?? []);

  const lessonBodies = lessons.map((lesson) => ({ lesson, body: JSON.stringify(lesson) }));
  const roadmapBody = JSON.stringify(roadmap);
  const charsBody = JSON.stringify(buildCharIndex(lessons, groups));
  const groupBodies = groups.map((group) => ({ group, body: JSON.stringify(group) }));
  const version = createHash('sha256')
    .update(
      [
        roadmapBody,
        charsBody,
        ...lessonBodies.map((b) => b.body),
        ...groupBodies.map((b) => b.body),
      ].join('\n'),
    )
    .digest('hex')
    .slice(0, 10);

  const manifest: Manifest = {
    schemaVersion: 1,
    version,
    roadmap: `/content/v${version}/roadmap.json`,
    chars: `/content/v${version}/chars.json`,
    realLife: Object.fromEntries(
      groups.map((g) => [
        g.code,
        { title: g.title, path: `/content/v${version}/real-life/${g.code}.json` },
      ]),
    ),
    lessons: Object.fromEntries(
      lessonBodies.map(({ lesson }) => [
        lesson.code,
        { title: lesson.title, path: `/content/v${version}/lessons/${lesson.code}.json` },
      ]),
    ),
  };

  return [
    ...lessonBodies.map(({ lesson, body }) => ({
      path: `content/v${version}/lessons/${lesson.code}.json`,
      body,
    })),
    ...groupBodies.map(({ group, body }) => ({
      path: `content/v${version}/real-life/${group.code}.json`,
      body,
    })),
    { path: `content/v${version}/roadmap.json`, body: roadmapBody },
    { path: `content/v${version}/chars.json`, body: charsBody },
    { path: 'content/manifest.json', body: JSON.stringify(manifest) },
  ];
}
