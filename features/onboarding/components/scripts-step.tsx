import { ButtonLink } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils/cn';
import { OnbStep } from './onb-step';

const copy = vi.onboarding.scripts;
const SCRIPTS = [
  { glyph: 'あ', ...copy.hiragana, tile: 'bg-brand-subtle', current: true },
  { glyph: 'ア', ...copy.katakana, tile: 'bg-error-bg', current: false },
  { glyph: '日', ...copy.kanji, tile: 'bg-achievement-bg', current: false },
];

/** Informational step: the learner only meets Hiragana first. */
export function ScriptsStep() {
  return (
    <OnbStep
      step={2}
      backHref={ROUTES.onboarding.level}
      title={copy.title}
      sub={copy.sub}
      footer={
        <ButtonLink size="lg" href={ROUTES.onboarding.goal}>
          {vi.common.continue}
        </ButtonLink>
      }
    >
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {SCRIPTS.map((s) => (
          <li
            key={s.name}
            className={cn(
              'bg-surface flex items-center gap-4 rounded-xl p-4',
              s.current ? 'border-border-brand border-2' : 'border-border border',
            )}
          >
            <div
              lang="ja"
              aria-hidden="true"
              className={cn(
                'font-jp text-glyph-tile-2 flex size-16 flex-none items-center justify-center rounded-xl font-medium',
                s.tile,
              )}
            >
              {s.glyph}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-body font-semibold">{s.name}</span>
                <span
                  className={cn(
                    'text-overline rounded-full px-2 py-0.5',
                    s.current
                      ? 'bg-achievement-bg text-achievement-text'
                      : 'text-muted-foreground bg-subtle',
                  )}
                >
                  {s.tag}
                </span>
              </div>
              <div className="text-muted-foreground text-body-sm mt-1">{s.desc}</div>
            </div>
          </li>
        ))}
      </ol>
      <p className="bg-card-selected-bg text-body-sm m-0 rounded-lg px-4 py-3">
        {copy.calloutPre}
        <strong>{copy.hiragana.name}</strong>
        {copy.calloutPost}
      </p>
    </OnbStep>
  );
}
