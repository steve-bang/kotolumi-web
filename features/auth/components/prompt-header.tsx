import { Icon, type IconName } from '@/components/ui/icon';

/** The medal, kicker and headline that open both guest invitations. */
export function PromptHeader({
  icon,
  overline,
  title,
  body,
}: {
  icon: IconName;
  overline: string;
  title: string;
  body: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span className="bg-achievement-bg text-achievement-text flex size-16 items-center justify-center rounded-full">
        <Icon name={icon} size={32} />
      </span>
      <p className="text-achievement-text text-overline m-0 mt-1">{overline}</p>
      <h2 className="text-h3 m-0 text-balance">{title}</h2>
      <p className="text-muted-foreground text-body-sm m-0 text-balance">{body}</p>
    </div>
  );
}
