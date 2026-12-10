import { createHash } from 'node:crypto';
import { lessonSchema, type Lesson, type Manifest } from './schema';

export interface BuiltFile {
  path: string; // relative to public/, starts with content/
  body: string;
}

/** Pure: raw lesson JSON strings in, validated files + manifest out. Throws on invalid content. */
export function buildContent(raw: { file: string; json: string }[]): BuiltFile[] {
  const lessons: Lesson[] = raw
    .map(({ file, json }) => {
      const parsed = lessonSchema.safeParse(JSON.parse(json));
      if (!parsed.success) {
        const issues = parsed.error.issues
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ');
        throw new Error(`Invalid lesson ${file}: ${issues}`);
      }
      if (file !== `${parsed.data.code}.json`) {
        throw new Error(`File ${file} must be named ${parsed.data.code}.json`);
      }
      return parsed.data;
    })
    .sort((a, b) => a.code.localeCompare(b.code));

  const codes = lessons.map((l) => l.code);
  const dupe = codes.find((c, i) => codes.indexOf(c) !== i);
  if (dupe) throw new Error(`Duplicate lesson code: ${dupe}`);
  const nextMissing = lessons.find((l) => l.next && !codes.includes(l.next.code));
  if (nextMissing) throw new Error(`${nextMissing.code}.next points to an unknown lesson`);

  const bodies = lessons.map((l) => ({ lesson: l, body: JSON.stringify(l) }));
  const version = createHash('sha256')
    .update(bodies.map((b) => b.body).join('\n'))
    .digest('hex')
    .slice(0, 10);

  const manifest: Manifest = {
    schemaVersion: 1,
    version,
    lessons: Object.fromEntries(
      bodies.map(({ lesson }) => [
        lesson.code,
        { title: lesson.title, path: `/content/v${version}/lessons/${lesson.code}.json` },
      ]),
    ),
  };

  return [
    ...bodies.map(({ lesson, body }) => ({
      path: `content/v${version}/lessons/${lesson.code}.json`,
      body,
    })),
    { path: 'content/manifest.json', body: JSON.stringify(manifest) },
  ];
}
