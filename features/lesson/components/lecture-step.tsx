'use client';
import { Icon } from '@/components/ui/icon';
import { AudioButton } from '@/components/jp/audio-button';
import type { LectureBlock, LectureStep as LectureStepData } from '@/lib/content/schema';
import { vi } from '@/lib/copy/vi';
import { useUiStore } from '@/stores/ui.store';
import { cn } from '@/lib/utils/cn';

const H2 = 'text-foreground m-0 mb-2 text-h5';

const TONES = {
  tip: 'bg-card-selected-bg text-brand-foreground',
  watch: 'bg-warning-bg text-warning',
  culture: 'bg-achievement-bg text-achievement-text',
} as const;

function Block({ block }: { block: LectureBlock }) {
  const showRomaji = useUiStore((s) => s.romaji);

  switch (block.type) {
    case 'text':
      return (
        <section>
          {block.heading && <h2 className={H2}>{block.heading}</h2>}
          {block.body.split(/\n{2,}/).map((p, i) => (
            <p key={i} lang="vi" className="text-foreground text-body m-0 mb-2 last:mb-0">
              {p}
            </p>
          ))}
        </section>
      );

    case 'glyphs':
      return (
        <section>
          {block.heading && <h2 className={H2}>{block.heading}</h2>}
          <ul
            className="m-0 grid list-none gap-2 p-0"
            style={{
              gridTemplateColumns:
                block.items.length <= 5
                  ? `repeat(${block.items.length}, minmax(0, 1fr))`
                  : 'repeat(auto-fit, minmax(72px, 1fr))',
            }}
          >
            {block.items.map((g, i) => (
              <li
                key={`${g.ch}-${i}`}
                className="border-border bg-surface flex flex-col items-center gap-1 rounded-xl border px-2 py-3"
              >
                <span lang="ja" className="font-jp text-brand-foreground text-h1 font-normal">
                  {g.ch}
                </span>
                {g.caption && (
                  <span className="text-muted-foreground text-body-sm">{g.caption}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      );

    case 'examples':
      return (
        <section>
          {block.heading && <h2 className={H2}>{block.heading}</h2>}
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {block.items.map((e, i) => (
              <li
                key={`${e.jp}-${i}`}
                className="border-border bg-surface flex items-center gap-3 rounded-xl border px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div lang="ja" className="font-jp text-brand-foreground text-h4 font-normal">
                    {e.jp}
                  </div>
                  {showRomaji && e.romaji && (
                    <div className="text-muted-foreground text-body-sm mt-0.5">{e.romaji}</div>
                  )}
                  <div className="text-muted-foreground text-body-sm mt-0.5">{e.vi}</div>
                </div>
                <AudioButton
                  text={e.speak ?? e.jp}
                  label={vi.lesson.lectureListen(e.jp)}
                  iconOnly
                />
              </li>
            ))}
          </ul>
        </section>
      );

    case 'compare':
      return (
        <section>
          {block.heading && <h2 className={H2}>{block.heading}</h2>}
          <div className="border-border overflow-hidden rounded-xl border">
            <table className="bg-surface text-body w-full border-collapse text-left">
              <thead>
                <tr className="bg-card-selected-bg text-brand-foreground">
                  {block.columns.map((c) => (
                    <th key={c} scope="col" className="text-label px-4 py-2">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map(([a, b], i) => (
                  <tr key={i} className="border-border border-t">
                    <td lang="ja" className="font-jp px-4 py-2">
                      {a}
                    </td>
                    <td className="text-muted-foreground px-4 py-2">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );

    case 'list': {
      const List = block.ordered ? 'ol' : 'ul';
      return (
        <section>
          {block.heading && <h2 className={H2}>{block.heading}</h2>}
          <List
            className={cn(
              'text-foreground text-body m-0 flex flex-col gap-2 pl-5',
              block.ordered ? 'list-decimal' : 'list-disc',
            )}
          >
            {block.items.map((it, i) => (
              <li key={i}>{it}</li>
            ))}
          </List>
        </section>
      );
    }

    case 'callout':
      return (
        <aside className={cn('text-body-sm rounded-xl px-4 py-3', TONES[block.tone])}>
          <strong>{vi.lesson.lectureTone[block.tone]}: </strong>
          {block.body}
        </aside>
      );

    case 'summary':
      return (
        <section className="border-border-brand bg-surface rounded-xl border-2 px-5 py-4">
          <h2 className={cn(H2, 'text-brand-foreground')}>{vi.lesson.lectureSummary}</h2>
          <ul className="text-foreground text-body m-0 flex list-none flex-col gap-2 p-0">
            {block.items.map((it, i) => (
              <li key={i} className="flex gap-2">
                <Icon name="check" size={16} className="text-brand-foreground mt-1" />
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </section>
      );
  }
}

export function LectureStep({ step }: { step: LectureStepData }) {
  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <header className="flex flex-col gap-2">
        {step.minutes && (
          <p className="text-brand-foreground text-label m-0">
            {vi.lesson.lectureMinutes(step.minutes)}
          </p>
        )}
        <h1 className="text-h3 m-0">{step.title}</h1>
        {step.lead && <p className="text-muted-foreground text-body m-0">{step.lead}</p>}
      </header>
      {step.blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
    </div>
  );
}
