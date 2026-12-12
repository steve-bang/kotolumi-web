import { Icon } from '@/components/ui/icon';
import { passwordChecks, passwordStrength } from '@/lib/account/credentials';
import { vi } from '@/lib/copy/vi';
import { cn } from '@/lib/utils/cn';

const copy = vi.auth.register;

const FILL = ['', 'bg-error', 'bg-progress', 'bg-success'] as const;
const TEXT = ['', 'text-error', 'text-brand-foreground', 'text-brand-foreground'] as const;

function Rule({ met, label }: { met: boolean; label: string }) {
  return (
    <li
      className={cn(
        'text-caption flex items-center gap-2',
        met ? 'text-brand-foreground' : 'text-muted-foreground',
      )}
    >
      {met ? (
        <Icon name="check" size={16} bold />
      ) : (
        <span
          aria-hidden="true"
          className="border-tertiary-foreground ml-0.5 size-3 rounded-full border-[1.5px]"
        />
      )}
      {label}
      <span className="sr-only">{met ? copy.ruleMet : copy.ruleUnmet}</span>
    </li>
  );
}

/** Strength bar plus the two rules, so the learner sees what is missing as they type. */
export function PasswordMeter({ password, minLength }: { password: string; minLength: number }) {
  const level = passwordStrength(password, minLength);
  const checks = passwordChecks(password, minLength);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2" role="status">
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className={cn(
              'h-1.5 flex-1 rounded-full',
              i <= level ? FILL[level] : 'bg-progress-track',
            )}
          />
        ))}
        <span
          className={cn('text-caption ml-2 min-w-14 font-semibold whitespace-nowrap', TEXT[level])}
        >
          {copy.strength[level]}
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        <Rule met={checks.longEnough} label={copy.ruleLength(minLength)} />
        <Rule met={checks.mixed} label={copy.ruleMixed} />
      </ul>
    </div>
  );
}
