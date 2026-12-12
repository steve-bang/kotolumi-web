'use client';
import { ButtonLink } from '@/components/ui/button';
import { OptionCard, OptionGroup } from '@/components/ui/option-card';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { useOnboardingStore } from '../onboarding.store';
import { OnbStep } from './onb-step';

const copy = vi.onboarding.goal;

export function GoalStep() {
  const { dailyGoalMinutes, setGoal } = useOnboardingStore();
  // Options and the recommended value are remote-configurable; an option without copy is skipped.
  const options = useConfig(CONFIG.onboardingGoalOptionsMinutes).filter((m) => m in copy.options);
  const recommended = useConfig(CONFIG.onboardingGoalDefaultMinutes);
  const weeks = useConfig(CONFIG.onboardingEstimatedWeeks);

  return (
    <OnbStep
      step={3}
      backHref={ROUTES.onboarding.scripts}
      title={copy.title}
      sub={copy.sub}
      footer={
        <ButtonLink size="lg" href={ROUTES.onboarding.display}>
          {vi.common.continue}
        </ButtonLink>
      }
    >
      <OptionGroup label={copy.group}>
        {options.map((m) => {
          const o = copy.options[m]!;
          const isRecommended = m === recommended;
          return (
            <OptionCard
              key={m}
              checked={dailyGoalMinutes === m}
              onSelect={() => setGoal(m)}
              title={`${o.range} · ${o.name}`}
              description={isRecommended ? copy.estimate(weeks) : o.desc}
              badge={isRecommended ? vi.onboarding.level.recommended : undefined}
            />
          );
        })}
      </OptionGroup>
      <p className="text-muted-foreground m-0 text-[13px] leading-normal">{copy.footnote}</p>
    </OnbStep>
  );
}
