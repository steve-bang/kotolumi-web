import 'server-only';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/** Build-time only: lesson codes available in content/ (for generateStaticParams). */
export function listLessonCodes(): string[] {
  return readdirSync(join(process.cwd(), 'content', 'lessons'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''));
}
