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
    <main className="flex w-full max-w-[1000px] flex-col gap-3 p-4 md:gap-6 md:p-8">
      <header>
        <h1 className="m-0 text-[22px] font-semibold md:text-[30px] md:leading-tight">
          {copy.title}
        </h1>
        <p className="text-muted-foreground mt-0.5 mb-0 text-[13px] md:mt-1.5 md:text-sm">
          <span className="md:hidden">{copy.subtitleMobile}</span>
          <span className="hidden md:inline">{copy.subtitle}</span>
        </p>
      </header>

      <section
        aria-label={copy.suggestionAria}
        className="bg-card-selected-bg flex flex-col gap-2.5 rounded-[20px] p-4 md:flex-row md:flex-wrap md:items-center md:gap-5 md:rounded-3xl md:px-7 md:py-6"
      >
        <div
          lang="ja"
          aria-hidden="true"
          className="font-jp text-brand-foreground bg-surface hidden size-[72px] flex-none items-center justify-center rounded-[20px] text-[40px] md:flex"
        >
          あ
        </div>
        <div className="min-w-0 md:flex-1 md:basis-[280px]">
          <span className="text-brand-foreground text-[11px] font-semibold tracking-[0.08em] md:text-xs">
            {copy.suggestion}
          </span>
          <div className="mt-1 text-[17px] font-semibold md:text-xl">{copy.suggestionTitle}</div>
          <div className="text-muted-foreground mt-0.5 text-[13px] md:text-sm">
            {copy.suggestionMeta(suggestion.count, suggestion.minutes)}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onStart('listen')}
          className={buttonClass({ size: 'lg', className: 'md:w-auto md:px-7' })}
        >
          {copy.start}
        </button>
      </section>

      <section aria-label={copy.skillsAria} className="flex flex-col gap-3">
        <h2 className="m-0 mt-1 text-base font-semibold md:text-lg">{copy.skills}</h2>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[repeat(auto-fill,minmax(280px,1fr))] md:gap-4">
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
                      'font-jp flex size-10 flex-none items-center justify-center rounded-xl text-[22px] md:size-12 md:rounded-[14px] md:text-2xl',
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
                    <span className="block text-base font-semibold">{text.title}</span>
                    <span className="text-muted-foreground mt-0.5 block text-xs">
                      {open ? copy.ready : copy.locked}
                    </span>
                  </span>
                </div>
                <div className="text-[15px] font-semibold md:hidden">{text.title}</div>
                <div className="text-muted-foreground text-xs leading-snug md:hidden">
                  {masteryNote(skill, props)}
                </div>
                <p className="text-muted-foreground m-0 hidden min-h-10 text-[13px] leading-normal md:block">
                  {text.desc}
                </p>
                <div className="border-border text-muted-foreground hidden border-t pt-2.5 text-xs md:block">
                  {masteryNote(skill, props)}
                </div>
                <span
                  className={cn(
                    'hidden h-11 items-center justify-center rounded-[10px] text-sm font-semibold md:flex',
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
              'border-border flex min-h-[116px] flex-col gap-1.5 rounded-2xl border p-3.5 text-left md:min-h-0 md:gap-3 md:rounded-[20px] md:p-5',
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
