import { create } from 'zustand';
import type { LayerVisibility, StoryPillId } from '@ecco/shared';

interface LayerState {
  visibility: LayerVisibility;
  savedVisibility: LayerVisibility | null;
  activePill: StoryPillId;
  setActivePill: (pill: StoryPillId) => void;
  setVisibility: (vis: LayerVisibility) => void;
  saveVisibility: () => void;
  restoreVisibility: () => void;
}

export const useLayerStore = create<LayerState>((set, get) => ({
  visibility: { sr311: true, crash: true, fire: true },
  savedVisibility: null,
  activePill: 'combined',
  setActivePill: (pill) => {
    const vis: LayerVisibility = pill === 'combined'
      ? { sr311: true, crash: true, fire: true }
      : { sr311: pill === 'sr311', crash: pill === 'crash', fire: true };
    set({ activePill: pill, visibility: vis });
  },
  setVisibility: (visibility) => set({ visibility }),
  saveVisibility: () => {
    const { visibility } = get();
    set({ savedVisibility: { ...visibility } });
  },
  restoreVisibility: () => {
    const { savedVisibility } = get();
    if (savedVisibility) {
      set({ visibility: savedVisibility, savedVisibility: null });
    }
  },
}));
