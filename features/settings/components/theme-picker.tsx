'use client';
import { OptionCard, OptionGroup } from '@/components/ui/option-card';
import { vi } from '@/lib/copy/vi';
import { setThemeChoice, THEME_CHOICES } from '@/lib/theme/theme';
import { useThemeChoice } from '@/lib/theme/use-theme';

const copy = vi.settings.theme;

export function ThemePicker() {
  const choice = useThemeChoice();
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 text-base font-semibold">{copy.title}</h2>
      <OptionGroup label={copy.title}>
        {THEME_CHOICES.map((c) => (
          <OptionCard
            key={c}
            checked={choice === c}
            onSelect={() => setThemeChoice(c)}
            title={copy.options[c].title}
            description={copy.options[c].description}
          />
        ))}
      </OptionGroup>
    </section>
  );
}
