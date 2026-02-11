export interface ViewState {
  longitude: number;
  latitude: number;
  zoom: number;
  pitch: number;
  bearing: number;
  transitionDuration?: number;
  transitionInterpolator?: unknown;
}

export interface TimeRange {
  from: string; // ISO date
  to: string;   // ISO date
}

export type StoryPillId = 'sr311' | 'crash' | 'fire' | 'combined';

export interface LayerVisibility {
  sr311: boolean;
  crash: boolean;
  fire: boolean;
}
