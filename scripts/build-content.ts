/**
 * Validates content/lessons/*.json and emits versioned files to public/content/.
 * Runs before `dev` and `build`; fails the build on invalid content.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildContent } from '../lib/content/build';

const root = process.cwd();
// CONTENT_DIR lets the e2e build use a frozen fixture instead of the real curriculum.
const contentDir = join(root, process.env.CONTENT_DIR ?? 'content');
const lessonsDir = join(contentDir, 'lessons');
const outDir = join(root, 'public', 'content');

const raw = readdirSync(lessonsDir)
  .filter((f) => f.endsWith('.json'))
  .map((file) => ({ file, json: readFileSync(join(lessonsDir, file), 'utf8') }));

const realLifeDir = join(contentDir, 'real-life');
const realLife = readdirSync(realLifeDir)
  .filter((f) => f.endsWith('.json'))
  .map((file) => ({ file, json: readFileSync(join(realLifeDir, file), 'utf8') }));

const files = buildContent({
  realLife,
  lessons: raw,
  roadmap: readFileSync(join(contentDir, 'roadmap.json'), 'utf8'),
});

rmSync(outDir, { recursive: true, force: true });
for (const f of files) {
  const target = join(root, 'public', f.path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, f.body);
}
console.log(
  `content: ${raw.length} lesson(s), ${realLife.length} real-life group(s) -> public/content`,
);
for (const { file, json } of realLife) {
  if (!(JSON.parse(json) as { reviewed?: boolean }).reviewed) {
    console.warn(`content: ${file} has not been reviewed by a Japanese speaker yet`);
  }
}
