import { useEffect, useRef } from 'react';
import { useMapStore } from '../stores/mapStore';
import { useLayerStore } from '../stores/layerStore';
import { useTimeStore } from '../stores/timeStore';
import type { StoryPillId } from '@ecco/shared';

const DEBOUNCE_MS = 300;

function parseFloat_(val: string | null, fallback: number): number {
  if (!val) return fallback;
  const n = parseFloat(val);
  return isNaN(n) ? fallback : n;
}

/** Restore state from URL on initial load */
export function restoreFromUrl() {
  const params = new URLSearchParams(window.location.search);

  // ViewState
  const lng = params.get('lng');
  const lat = params.get('lat');
  const z = params.get('z');
  const p = params.get('p');
  const b = params.get('b');

  if (lng || lat || z || p || b) {
    useMapStore.getState().setViewState({
      longitude: parseFloat_(lng, -97.7431),
      latitude: parseFloat_(lat, 30.2672),
      zoom: parseFloat_(z, 11),
      pitch: parseFloat_(p, 45),
      bearing: parseFloat_(b, 0),
    });
  }

  // Layer visibility from 'l' param, or fall back to 'pill' param
  const layers = params.get('l');
  if (layers) {
    const active = layers.split(',');
    useLayerStore.getState().setVisibility({
      sr311: active.includes('sr311'),
      crash: active.includes('crash'),
      fire: active.includes('fire'),
    });
  } else {
    const pill = params.get('pill') as StoryPillId | null;
    if (pill && ['sr311', 'crash', 'fire', 'combined'].includes(pill)) {
      useLayerStore.getState().setActivePill(pill);
    }
  }

  // Time
  const from = params.get('from');
  const to = params.get('to');
  if (from && to) {
    useTimeStore.getState().setTimeRange(from, to);
  }

  // Selected hex
  const hex = params.get('hex');
  if (hex) {
    useMapStore.getState().selectHex(hex);
  }
}

/** Hook: sync store state → URL params (debounced) */
export function useUrlSync() {
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const unsubs = [
      useMapStore.subscribe((state) => scheduleUpdate(state.viewState, state.selectedHex)),
      useLayerStore.subscribe((state) => scheduleUpdate(undefined, undefined, state.activePill)),
      useTimeStore.subscribe((state) => scheduleUpdate(undefined, undefined, undefined, state.from, state.to)),
    ];

    function scheduleUpdate(
      vs?: { longitude: number; latitude: number; zoom: number; pitch: number; bearing: number },
      hex?: string | null,
      pill?: string,
      from?: string,
      to?: string,
    ) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => writeUrl(), DEBOUNCE_MS);
    }

    return () => {
      unsubs.forEach((u) => u());
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);
}

function writeUrl() {
  const vs = useMapStore.getState().viewState;
  const hex = useMapStore.getState().selectedHex;
  const { visibility } = useLayerStore.getState();
  const { from, to } = useTimeStore.getState();

  const params = new URLSearchParams();
  params.set('lat', vs.latitude.toFixed(4));
  params.set('lng', vs.longitude.toFixed(4));
  params.set('z', vs.zoom.toFixed(1));
  params.set('p', vs.pitch.toFixed(0));
  params.set('b', vs.bearing.toFixed(0));

  const activeLayers = Object.entries(visibility)
    .filter(([, v]) => v)
    .map(([k]) => k);
  if (activeLayers.length > 0) {
    params.set('l', activeLayers.join(','));
  }

  params.set('from', from);
  params.set('to', to);
  if (hex) params.set('hex', hex);

  const url = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', url);
}
