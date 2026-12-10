import { create } from 'zustand';

interface UiState {
  showRomaji: boolean;
  autoPronounce: boolean;
  setShowRomaji: (v: boolean) => void;
  setAutoPronounce: (v: boolean) => void;
}

/** In-memory display preferences. TODO(phase 4): persist in the profile document. */
export const useUiStore = create<UiState>((set) => ({
  showRomaji: true,
  autoPronounce: false,
  setShowRomaji: (showRomaji) => set({ showRomaji }),
  setAutoPronounce: (autoPronounce) => set({ autoPronounce }),
}));
