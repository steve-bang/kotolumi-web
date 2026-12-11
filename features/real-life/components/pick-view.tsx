'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/notice';
import { vi } from '@/lib/copy/vi';
import type { RealLifeSituation, RealLifeWord } from '@/lib/content/schema';
import { MenuBoard } from './boards';
import { ChoiceGroup } from './choice-group';
import { Prompt, Tip } from './focus-page';
import { StationRoute } from './station-route';

const copy = vi.realLife;

type Pickable = Extract<RealLifeSituation, { kind: 'menu' | 'station' }>;

interface Props {
  situation: Pickable;
  words: ReadonlyMap<string, RealLifeWord>;
  onCorrect: () => void;
}

/** Menu and station situations: pick one of three options, then check. Wrong answers can be retried. */
export function PickView({ situation, words, onCorrect }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const isMenu = situation.kind === 'menu';
  const answer = words.get(situation.answer)!;

  const check = () => {
    if (picked === situation.answer) onCorrect();
    else setWrong(picked);
  };

  return (
    <>
      <Prompt label={copy.situation.mission}>
        {isMenu ? (
          situation.prompt
        ) : (
          <StationPrompt text={situation.prompt} reading={answer.reading} />
        )}
      </Prompt>
      {isMenu ? (
        <MenuBoard title={situation.title} rows={situation.rows} words={words} />
      ) : (
        <StationRoute
          from={situation.from ? words.get(situation.from) : undefined}
          target={answer}
        />
      )}
      <ChoiceGroup
        label={isMenu ? copy.menu.pickAria : copy.station.pickAria}
        options={situation.options.map((code) => ({
          code,
          text: words.get(code)!.ch,
        }))}
        picked={picked}
        wrong={wrong}
        onPick={(code) => {
          setPicked(code);
          setWrong(null);
        }}
        tall={!isMenu}
        textClass={isMenu ? 'text-xl' : 'text-[22px] font-bold'}
      />
      {wrong && <Notice tone="danger">{copy.situation.wrong}</Notice>}
      {!isMenu && situation.tip && <Tip label={copy.situation.tip}>{situation.tip}</Tip>}
      <div className="flex-1" />
      <Button size="lg" disabled={picked === null} onClick={check}>
        {copy.situation.check}
      </Button>
    </>
  );
}

/** The prompt names the reading in Japanese (the announcement); render it with the Japanese font. */
function StationPrompt({ text, reading }: { text: string; reading: string }) {
  const at = text.indexOf(reading);
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span lang="ja" className="font-jp">
        {reading}
      </span>
      {text.slice(at + reading.length)}
    </>
  );
}
