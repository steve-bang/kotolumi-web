/**
 * Validates content/lessons/*.json and emits versioned files to public/content/.
 * Runs before `dev` and `build`; fails the build on invalid content.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildContent } from '../lib/content/build';

const root = process.cwd();
const lessonsDir = join(root, 'content', 'lessons');
const outDir = join(root, 'public', 'content');

const raw = readdirSync(lessonsDir)
  .filter((f) => f.endsWith('.json'))
  .map((file) => ({ file, json: readFileSync(join(lessonsDir, file), 'utf8') }));

const files = buildContent({
  lessons: raw,
  roadmap: readFileSync(join(root, 'content', 'roadmap.json'), 'utf8'),
});

rmSync(outDir, { recursive: true, force: true });
for (const f of files) {
  const target = join(root, 'public', f.path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, f.body);
}
console.log(`content: ${raw.length} lesson(s) -> public/content`);
