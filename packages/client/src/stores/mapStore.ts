import { create } from 'zustand';
import { FlyToInterpolator } from '@deck.gl/core';
import type { ViewState } from '@ecco/shared';
import { AUSTIN_CENTER } from '@ecco/shared';

interface MapState {
  viewState: ViewState;
  savedViewState: ViewState | null;
  selectedHex: string | null;
  setViewState: (vs: Partial<ViewState>) => void;
  selectHex: (h3Index: string | null) => void;
  flyTo: (target: Partial<ViewState>) => void;
  saveViewState: () => void;
  restoreViewState: () => void;
}

export const useMapStore = create<MapState>((set, get) => ({
  // Start zoomed out over Texas for cinematic opening
  viewState: {
    longitude: AUSTIN_CENTER.longitude,
    latitude: AUSTIN_CENTER.latitude,
    zoom: 6,
    pitch: 0,
    bearing: 0,
  },
  savedViewState: null,
  selectedHex: null,
  setViewState: (vs) => set((s) => ({ viewState: { ...s.viewState, ...vs } })),
  selectHex: (h3Index) => set({ selectedHex: h3Index }),
  flyTo: (target) => set((s) => ({
    viewState: {
      ...s.viewState,
      ...target,
      transitionDuration: target.transitionDuration ?? 2000,
      transitionInterpolator: new FlyToInterpolator(),
    },
  })),
  saveViewState: () => {
    const { viewState } = get();
    set({ savedViewState: { ...viewState } });
  },
  restoreViewState: () => {
    const { savedViewState } = get();
    if (savedViewState) {
      set((s) => ({
        viewState: {
          ...s.viewState,
          ...savedViewState,
          transitionDuration: 2000,
          transitionInterpolator: new FlyToInterpolator(),
        },
        savedViewState: null,
      }));
    }
  },
}));
