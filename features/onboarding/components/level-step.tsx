'use client';
import { ButtonLink } from '@/components/ui/button';
import { OptionCard, OptionGroup } from '@/components/ui/option-card';
import { useConfig } from '@/lib/config/use-config';
import { CONFIG } from '@/lib/config/keys';
import { vi } from '@/lib/copy/vi';
import { LEVELS, type Level } from '@/lib/repo';
import { ROUTES } from '@/lib/routes';
import { useOnboardingStore } from '../onboarding.store';
import { OnbStep } from './onb-step';

const copy = vi.onboarding.level;

export function LevelStep() {
  const { level, setLevel } = useOnboardingStore();
  // Until the placement test ships, "kana"/"some" must not promise a test that does not exist.
  const placement = useConfig(CONFIG.featurePlacementTest);

  const text = (l: Level) => {
    const c = copy[l];
    return {
      title: c.title,
      description: 'descNoTest' in c && !placement ? c.descNoTest : c.desc,
    };
  };

  return (
    <OnbStep
      step={1}
      backHref={ROUTES.root}
      title={copy.title}
      sub={copy.sub}
      footer={
        <ButtonLink size="lg" href={ROUTES.onboarding.scripts}>
          {vi.common.continue}
        </ButtonLink>
      }
    >
      <OptionGroup label={copy.group}>
        {LEVELS.map((l) => (
          <OptionCard
            key={l}
            checked={level === l}
            onSelect={() => setLevel(l)}
            badge={l === 'new' ? copy.recommended : undefined}
            {...text(l)}
          />
        ))}
      </OptionGroup>
      {placement && (
        <p className="text-muted-foreground m-0 text-xs leading-normal">{copy.footnote}</p>
      )}
    </OnbStep>
  );
}
