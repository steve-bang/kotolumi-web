'use client';
import { AudioButton } from '@/components/jp/audio-button';
import type { LectureBlock, LectureStep as LectureStepData } from '@/lib/content/schema';
import { vi } from '@/lib/copy/vi';
import { useUiStore } from '@/stores/ui.store';
import { cn } from '@/lib/utils/cn';

const H2 = 'text-ink m-0 mb-2 text-base font-semibold';

const TONES = {
  tip: 'bg-brand-soft text-brand-deep',
  watch: 'bg-warn-bg text-warn-ink',
  culture: 'bg-gold-bg text-gold-ink',
} as const;

function Block({ block }: { block: LectureBlock }) {
  const showRomaji = useUiStore((s) => s.romaji);

  switch (block.type) {
    case 'text':
      return (
        <section>
          {block.heading && <h2 className={H2}>{block.heading}</h2>}
          {block.body.split(/\n{2,}/).map((p, i) => (
            <p key={i} lang="vi" className="text-ink m-0 mb-2 text-[15px] leading-[1.7] last:mb-0">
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
                className="border-line bg-surface flex flex-col items-center gap-1 rounded-2xl border px-2 py-3"
              >
                <span lang="ja" className="font-jp text-brand-deep text-[32px] leading-none">
                  {g.ch}
                </span>
                {g.caption && <span className="text-ink-muted text-[13px]">{g.caption}</span>}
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
                className="border-line bg-surface flex items-center gap-3 rounded-2xl border px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div lang="ja" className="font-jp text-brand-deep text-xl leading-snug">
                    {e.jp}
                  </div>
                  {showRomaji && e.romaji && (
                    <div className="text-ink-muted mt-0.5 text-[13px]">{e.romaji}</div>
                  )}
                  <div className="text-ink-muted mt-0.5 text-sm">{e.vi}</div>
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
          <div className="border-line overflow-hidden rounded-2xl border">
            <table className="bg-surface w-full border-collapse text-left text-[15px]">
              <thead>
                <tr className="bg-brand-soft text-brand-deep">
                  {block.columns.map((c) => (
                    <th key={c} scope="col" className="px-4 py-2.5 text-sm font-semibold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map(([a, b], i) => (
                  <tr key={i} className="border-line border-t">
                    <td lang="ja" className="font-jp px-4 py-2.5">
                      {a}
                    </td>
                    <td className="text-ink-muted px-4 py-2.5">{b}</td>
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
              'text-ink m-0 flex flex-col gap-1.5 pl-5 text-[15px] leading-[1.6]',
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
        <aside
          className={cn('rounded-2xl px-4 py-3 text-[14px] leading-relaxed', TONES[block.tone])}
        >
          <strong>{vi.lesson.lectureTone[block.tone]}: </strong>
          {block.body}
        </aside>
      );

    case 'summary':
      return (
        <section className="border-brand-light bg-surface rounded-3xl border-2 px-5 py-4">
          <h2 className={cn(H2, 'text-brand-deep')}>{vi.lesson.lectureSummary}</h2>
          <ul className="text-ink m-0 flex list-none flex-col gap-1.5 p-0 text-[15px] leading-[1.6]">
            {block.items.map((it, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden="true" className="text-brand">
                  ✓
                </span>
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
      <header className="flex flex-col gap-1.5">
        {step.minutes && (
          <p className="text-brand m-0 text-[13px] font-semibold">
            {vi.lesson.lectureMinutes(step.minutes)}
          </p>
        )}
        <h1 className="m-0 text-xl font-semibold md:text-2xl">{step.title}</h1>
        {step.lead && <p className="text-ink-muted m-0 text-[15px] leading-relaxed">{step.lead}</p>}
      </header>
      {step.blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
    </div>
  );
}
