import { vi } from '@/lib/copy/vi';
import { cn } from '@/lib/utils/cn';
import { Icon, type IconName, type IconSize } from './icon';

/** Look of each title, lowest first. Colours are existing tokens only (docs/color-system.md). */
export const TITLE_LOOKS: { icon: IconName; tone: string }[] = [
  { icon: 'rank-recruit', tone: 'bg-badge-default-bg text-badge-default-text' },
  { icon: 'rank-traveler', tone: 'bg-badge-brand-bg text-badge-brand-text' },
  { icon: 'rank-swordsman', tone: 'bg-info-bg text-info' },
  { icon: 'rank-master', tone: 'bg-banner-bg text-banner-text' },
  {
    icon: 'rank-samurai',
    tone: 'bg-achievement-bg text-achievement-text border-achievement-border border',
  },
];

interface Props {
  /** 0-based index of the title. */
  index: number;
  /** Pill with name (default) or only a round icon. */
  variant?: 'pill' | 'icon';
  iconSize?: IconSize;
  className?: string;
}

/** A title (Tân binh … Samurai). The name is always written, so colour is never the only signal. */
export function TitleBadge({ index, variant = 'pill', iconSize = 16, className }: Props) {
  const i = Math.min(Math.max(0, index), TITLE_LOOKS.length - 1);
  const look = TITLE_LOOKS[i]!;
  const name = vi.ranks.names[i]!;
  if (variant === 'icon') {
    return (
      <span
        role="img"
        aria-label={name}
        className={cn('inline-flex items-center justify-center rounded-full', look.tone, className)}
      >
        <Icon name={look.icon} size={iconSize} />
      </span>
    );
  }
  return (
    <span
      className={cn(
        'text-label inline-flex items-center gap-1 rounded-full px-3 py-1',
        look.tone,
        className,
      )}
    >
      <Icon name={look.icon} size={iconSize} />
      {name}
    </span>
  );
}
