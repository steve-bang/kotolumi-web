import { PRESSABLE_CARD } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import { buttonClass } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import type { PracticeMode } from '@/lib/practice/questions';
import { cn } from '@/lib/utils/cn';

const copy = vi.practice;

interface Skill {
  id: keyof typeof copy.skill;
  glyph: string;
  /** Mode the tile opens; null when the skill is not available yet. */
  mode: PracticeMode | null;
}

const SKILLS: Skill[] = [
  { id: 'kana', glyph: 'あ', mode: 'read' },
  { id: 'listen', glyph: '聞', mode: 'listen' },
  { id: 'vocab', glyph: '語', mode: null },
  { id: 'grammar', glyph: '文', mode: null },
  { id: 'kanji', glyph: '漢', mode: null },
  { id: 'reading', glyph: '読', mode: null },
];

interface Props {
  /** Characters the learner has learned and how many of them are mastered (top Leitner box). */
  learned: number;
  mastered: number;
  suggestion: { count: number; minutes: number };
  onStart: (mode: PracticeMode) => void;
}

function masteryNote(skill: Skill, p: Props): string {
  if (skill.id === 'kana') return copy.mastered(p.mastered, p.learned);
  if (skill.id === 'listen') return copy.listenNote;
  return copy.lockedNote[skill.id as keyof typeof copy.lockedNote];
}

/** Entry screen: one suggested session and the skill tiles. */
export function PracticeHub(props: Props) {
  const { suggestion, onStart } = props;
  return (
    <main className="max-w-dashboard flex w-full flex-col gap-4 p-4 sm:gap-5 sm:p-6 lg:gap-6 lg:p-8">
      <header>
        <h1 className="text-h1 m-0">{copy.title}</h1>
        <p className="text-muted-foreground text-body-sm mt-0.5 mb-0 md:mt-2">
          <span className="md:hidden">{copy.subtitleMobile}</span>
          <span className="hidden md:inline">{copy.subtitle}</span>
        </p>
      </header>

      <section
        aria-label={copy.suggestionAria}
        className="bg-card-selected-bg flex flex-col gap-3 rounded-xl p-4 md:flex-row md:flex-wrap md:items-center md:gap-5 md:rounded-xl md:px-8 md:py-6"
      >
        <div
          lang="ja"
          aria-hidden="true"
          className="font-jp text-brand-foreground bg-surface text-display hidden size-[72px] flex-none items-center justify-center rounded-xl md:flex"
        >
          あ
        </div>
        <div className="min-w-0 md:flex-1 md:basis-[280px]">
          <span className="text-brand-foreground text-overline">{copy.suggestion}</span>
          <div className="text-body-lg mt-1 font-semibold">{copy.suggestionTitle}</div>
          <div className="text-muted-foreground text-body-sm mt-0.5">
            {copy.suggestionMeta(suggestion.count, suggestion.minutes)}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onStart('listen')}
          className={buttonClass({ size: 'lg', className: 'md:w-auto md:px-8' })}
        >
          {copy.start}
        </button>
      </section>

      <section aria-label={copy.skillsAria} className="flex flex-col gap-3">
        <h2 className="text-h5 m-0 mt-1">{copy.skills}</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fill,minmax(280px,1fr))] md:gap-4">
          {SKILLS.map((skill) => {
            const text = copy.skill[skill.id];
            const open = skill.mode !== null;
            const tile = (
              <>
                <div className="flex items-center justify-between md:justify-start md:gap-3">
                  <span
                    lang="ja"
                    aria-hidden="true"
                    className={cn(
                      'font-jp text-h3 flex size-10 flex-none items-center justify-center rounded-lg md:size-12 md:rounded-lg',
                      open
                        ? 'bg-brand-subtle text-brand-foreground'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {skill.glyph}
                  </span>
                  {!open && (
                    <span className="md:order-last md:ml-auto">
                      <Icon name="lock" size={16} className="text-tertiary-foreground" />
                    </span>
                  )}
                  <span className="hidden min-w-0 md:order-2 md:block">
                    <span className="text-body block font-semibold">{text.title}</span>
                    <span className="text-muted-foreground text-caption mt-0.5 block">
                      {open ? copy.ready : copy.locked}
                    </span>
                  </span>
                </div>
                <div className="text-body font-semibold md:hidden">{text.title}</div>
                <div className="text-muted-foreground text-caption md:hidden">
                  {masteryNote(skill, props)}
                </div>
                <p className="text-muted-foreground text-body-sm m-0 hidden min-h-10 md:block">
                  {text.desc}
                </p>
                <div className="border-border text-muted-foreground text-caption hidden border-t pt-2 md:block">
                  {masteryNote(skill, props)}
                </div>
                <span
                  className={cn(
                    'text-label hidden h-11 items-center justify-center rounded-md md:flex',
                    open
                      ? 'bg-button-primary-bg border-button-primary-bg text-button-primary-text border'
                      : 'text-muted-foreground border-tertiary-foreground border border-dashed',
                  )}
                >
                  {open ? copy.start : copy.notUnlocked}
                </span>
              </>
            );
            const cls = cn(
              'border-border flex min-h-[116px] flex-col gap-2 rounded-xl border p-4 text-left md:min-h-0 md:gap-3 md:rounded-xl md:p-5',
              open ? 'text-foreground bg-surface' : 'bg-subtle',
            );
            return open ? (
              <button
                key={skill.id}
                type="button"
                onClick={() => onStart(skill.mode!)}
                className={cn(
                  cls,
                  PRESSABLE_CARD,
                  'hover:border-border-brand focus-visible:outline-focus focus-visible:outline-2',
                )}
              >
                {tile}
              </button>
            ) : (
              <div key={skill.id} aria-disabled="true" className={cls}>
                {tile}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
