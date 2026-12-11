import 'server-only';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { situationSlug } from '@/lib/routes';

/** Build-time only: lesson codes available in content/ (for generateStaticParams). */
export function listLessonCodes(): string[] {
  return readdirSync(join(process.cwd(), 'content', 'lessons'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''));
}

/** Build-time only: `{ group, situation }` pairs in content/real-life (for generateStaticParams). */
export function listRealLifeSituations(): { group: string; situation: string }[] {
  const dir = join(process.cwd(), 'content', 'real-life');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .flatMap((f) => {
      const g = JSON.parse(readFileSync(join(dir, f), 'utf8')) as {
        code: string;
        situations: { code: string }[];
      };
      return g.situations.map((s) => ({ group: g.code, situation: situationSlug(s.code) }));
    });
}
