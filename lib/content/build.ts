import { createHash } from 'node:crypto';
import {
  lessonSchema,
  roadmapSchema,
  type CharIndex,
  type Lesson,
  type Manifest,
  type Roadmap,
} from './schema';

export interface BuiltFile {
  path: string; // relative to public/, starts with content/
  body: string;
}

export interface RawContent {
  lessons: { file: string; json: string }[];
  roadmap: string;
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

function buildCharIndex(lessons: Lesson[]): CharIndex {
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
          lesson: lesson.code,
        };
      }
    }
  }
  return { schemaVersion: 1, chars };
}

/** Pure: raw JSON in, validated files + manifest out. Throws on invalid content. */
export function buildContent(raw: RawContent): BuiltFile[] {
  const lessons = parseLessons(raw.lessons);
  const roadmap = parseRoadmap(raw.roadmap, lessons);

  const lessonBodies = lessons.map((lesson) => ({ lesson, body: JSON.stringify(lesson) }));
  const roadmapBody = JSON.stringify(roadmap);
  const charsBody = JSON.stringify(buildCharIndex(lessons));
  const version = createHash('sha256')
    .update([roadmapBody, charsBody, ...lessonBodies.map((b) => b.body)].join('\n'))
    .digest('hex')
    .slice(0, 10);

  const manifest: Manifest = {
    schemaVersion: 1,
    version,
    roadmap: `/content/v${version}/roadmap.json`,
    chars: `/content/v${version}/chars.json`,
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
    { path: `content/v${version}/roadmap.json`, body: roadmapBody },
    { path: `content/v${version}/chars.json`, body: charsBody },
    { path: 'content/manifest.json', body: JSON.stringify(manifest) },
  ];
}
