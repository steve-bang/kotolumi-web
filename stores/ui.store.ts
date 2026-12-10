import { create } from 'zustand';
import type { Display } from '@/lib/repo';

interface UiState extends Display {
  setRomaji: (v: boolean) => void;
  setFurigana: (v: boolean) => void;
  setAutoPronounce: (v: boolean) => void;
  /** Loads the saved display preferences once the profile is known. */
  hydrate: (d: Display) => void;
}

/** Display preferences used while studying. Initial values come from the profile. */
export const useUiStore = create<UiState>((set) => ({
  romaji: true,
  furigana: true,
  autoPronounce: false,
  setRomaji: (romaji) => set({ romaji }),
  setFurigana: (furigana) => set({ furigana }),
  setAutoPronounce: (autoPronounce) => set({ autoPronounce }),
  hydrate: (d) => set({ romaji: d.romaji, furigana: d.furigana, autoPronounce: d.autoPronounce }),
}));
