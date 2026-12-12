import { PRESSABLE_CARD } from '@/components/ui/pressable';
import { cn } from '@/lib/utils/cn';

interface Props {
  label: string;
  options: { code: string; text: string }[];
  picked: string | null;
  /** The option to mark as wrong after a failed check. */
  wrong: string | null;
  onPick: (code: string) => void;
  /** Station signs are taller than menu items. */
  tall?: boolean;
  textClass: string;
}

/** Three big buttons in a row; exactly one can be picked (a radio group). */
export function ChoiceGroup({ label, options, picked, wrong, onPick, tall, textClass }: Props) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-2">
      {options.map((o) => {
        const checked = picked === o.code;
        return (
          <button
            key={o.code}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onPick(o.code)}
            className={cn(
              PRESSABLE_CARD,
              'focus-visible:outline-focus flex items-center justify-center rounded-[14px] border-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2',
              tall ? 'min-h-16' : 'min-h-14',
              checked && wrong === o.code
                ? 'border-incorrect bg-error-bg'
                : checked
                  ? 'border-border-brand bg-card-selected-bg'
                  : 'border-border bg-surface',
            )}
          >
            <span lang="ja" className={cn('font-jp', textClass)}>
              {o.text}
            </span>
          </button>
        );
      })}
    </div>
  );
}
