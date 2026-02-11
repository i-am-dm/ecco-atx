import { create } from 'zustand';

interface TimeState {
  from: string;
  to: string;
  current: string;
  isPlaying: boolean;
  speed: 1 | 2 | 4;
  demoMode: boolean;
  setTimeRange: (from: string, to: string) => void;
  setCurrent: (date: string) => void;
  togglePlay: () => void;
  setSpeed: (s: 1 | 2 | 4) => void;
  setDemoMode: (on: boolean) => void;
}

export const useTimeStore = create<TimeState>((set) => ({
  from: '2024-01-01',
  to: new Date().toISOString().split('T')[0],
  current: new Date().toISOString().split('T')[0],
  isPlaying: false,
  speed: 1,
  demoMode: false,
  setTimeRange: (from, to) => set({ from, to }),
  setCurrent: (date) => set({ current: date }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setSpeed: (speed) => set({ speed }),
  setDemoMode: (demoMode) => set({ demoMode }),
}));
