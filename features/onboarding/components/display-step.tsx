'use client';
import { ButtonLink } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { vi } from '@/lib/copy/vi';
import type { Display } from '@/lib/repo';
import { ROUTES } from '@/lib/routes';
import { useOnboardingStore } from '../onboarding.store';
import { OnbStep } from './onb-step';

const copy = vi.onboarding.display;
const ROWS: { key: keyof Display; name: string; desc: string }[] = [
  { key: 'romaji', ...copy.romaji },
  { key: 'furigana', ...copy.furigana },
  { key: 'autoPronounce', ...copy.autoPronounce },
];

export function DisplayStep() {
  const { display, setDisplay } = useOnboardingStore();
  return (
    <OnbStep
      step={4}
      backHref={ROUTES.onboarding.goal}
      title={copy.title}
      sub={copy.sub}
      footer={
        <ButtonLink size="lg" href={ROUTES.onboarding.ready}>
          {vi.common.continue}
        </ButtonLink>
      }
    >
      <section
        aria-label={copy.preview}
        className="border-border bg-surface flex flex-col gap-1.5 rounded-[20px] border p-[18px]"
      >
        <span className="text-brand-foreground text-[11px] font-semibold tracking-[0.08em]">
          {copy.previewTag}
        </span>
        <div lang="ja" className="font-jp text-[26px] leading-[2]">
          <ruby>
            私{display.furigana && <rt className="text-muted-foreground text-[11px]">わたし</rt>}
          </ruby>
          は
          <ruby>
            学生
            {display.furigana && <rt className="text-muted-foreground text-[11px]">がくせい</rt>}
          </ruby>
          です。
        </div>
        {display.romaji && (
          <div className="text-muted-foreground text-sm">watashi wa gakusei desu</div>
        )}
        <div className="text-sm">{copy.translation}</div>
      </section>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {ROWS.map((r) => (
          <li key={r.key} className="border-border flex min-h-16 items-center gap-3 border-t">
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-semibold">{r.name}</div>
              <div className="text-muted-foreground mt-0.5 text-xs leading-snug">{r.desc}</div>
            </div>
            <Switch
              label={r.name}
              checked={display[r.key]}
              onChange={(v) => setDisplay({ [r.key]: v })}
            />
          </li>
        ))}
      </ul>
    </OnbStep>
  );
}
