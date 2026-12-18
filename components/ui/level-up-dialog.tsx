'use client';
import { useConfig } from '@/lib/config/use-config';
import { CONFIG } from '@/lib/config/keys';
import { vi } from '@/lib/copy/vi';
import { isMilestone, levelFor, titleIndexFor } from '@/lib/journey/levels';
import { cn } from '@/lib/utils/cn';
import { Button } from './button';
import { Dialog } from './dialog';
import { ProgressBar } from './progress-bar';
import { TitleBadge } from './title-badge';

const copy = vi.levelUp;

interface Props {
  /** The highest level just reached, or null for closed. */
  level: number | null;
  /** Total points after the award, for the bar towards the next level. */
  points: number;
  onClose: () => void;
}

/** Celebrates a level. The first level of a new title gets the larger "danh hiệu mới" version. */
export function LevelUpDialog({ level, points, onClose }: Props) {
  const base = useConfig(CONFIG.pointsLevelBase);
  const step = useConfig(CONFIG.pointsLevelStep);
  const starts = useConfig(CONFIG.levelTitleStarts);
  // Keep the last content while the dialog animates out.
  const shown = level ?? 0;
  const curve = { base, step };
  const info = levelFor(points, curve);
  const index = titleIndexFor(shown, starts);
  const milestone = isMilestone(shown, starts);
  const nextStart = starts[index + 1];
  const name = vi.ranks.names[index]!;

  return (
    <Dialog open={level !== null} onClose={onClose} label={copy.title(shown)}>
      <div className="flex flex-col items-center gap-3 text-center">
        {milestone && <span className="text-brand-foreground text-overline">{copy.newRank}</span>}
        <span className={cn('rounded-full', milestone && 'border-border-brand border-2 p-2')}>
          <TitleBadge
            index={index}
            variant="icon"
            iconSize={milestone ? 48 : 32}
            className={milestone ? 'size-24' : 'size-16'}
          />
        </span>
        <h2 className={cn('m-0', milestone ? 'text-h1' : 'text-h2')}>
          {milestone ? name : copy.title(shown)}
        </h2>
        {milestone ? (
          <p className="text-muted-foreground text-body m-0">
            {copy.title(shown)} {copy.rankLine(name)}
          </p>
        ) : (
          <TitleBadge index={index} />
        )}
        {milestone && (
          <p className="text-muted-foreground text-body-sm m-0">
            {nextStart === undefined
              ? copy.top
              : copy.nextRank(vi.ranks.names[index + 1]!, nextStart)}
          </p>
        )}
      </div>
      {!milestone && (
        <div className="flex flex-col gap-2">
          <ProgressBar
            value={(info.into / info.span) * 100}
            label={copy.progressAria(info.level + 1)}
            minVisible
          />
          <p className="text-muted-foreground text-caption m-0 text-center">
            {copy.toNext(info.toNext, info.level + 1)}
          </p>
        </div>
      )}
      <Button size="lg" onClick={onClose}>
        {copy.keepGoing}
      </Button>
    </Dialog>
  );
}
