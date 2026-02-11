import { useCallback, useState, useRef, useEffect, useMemo } from 'react';
import DeckGL from '@deck.gl/react';
import { Map } from 'react-map-gl/maplibre';
import { cellToLatLng } from 'h3-js';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useMapStore } from '../stores/mapStore';
import { useLayerStore } from '../stores/layerStore';
import { useTimeStore } from '../stores/timeStore';
import { useHexagonData } from '../hooks/useHexagonData';
import { useFireData } from '../hooks/useFireData';
import { useTimePlayback } from '../hooks/useTimePlayback';
import { createLayers } from '../layers/layerFactory';

const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

/** Rolling window size in days for time-based filtering */
const ROLLING_WINDOW_DAYS = 30;

/** Compute a rolling window start date, N days before the given date string */
function rollingFrom(current: string, days: number): string {
  const d = new Date(current);
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

/** Compute zoom level to fit a lat/lng bounding box into the viewport */
function zoomForBounds(
  minLat: number, maxLat: number, minLng: number, maxLng: number,
  viewportWidth: number, viewportHeight: number,
): number {
  const latRange = maxLat - minLat;
  const lngRange = maxLng - minLng;
  if (latRange === 0 && lngRange === 0) return 14;

  const latZoom = Math.log2((viewportHeight * 360) / (latRange * 256)) - 1;
  const lngZoom = Math.log2((viewportWidth * 360) / (lngRange * 256)) - 1;
  return Math.min(latZoom, lngZoom, 16);
}

export default function MapView() {
  const { viewState, setViewState, selectHex, flyTo } = useMapStore();
  const { visibility } = useLayerStore();
  const { current } = useTimeStore();

  // Use a rolling 90-day window ending at current slider position
  const windowFrom = useMemo(() => rollingFrom(current, ROLLING_WINDOW_DAYS), [current]);

  const { data: sr311Data } = useHexagonData('sr311', windowFrom, current);
  const { data: crashData } = useHexagonData('crash', windowFrom, current);
  const { data: fireData } = useFireData();

  // Drive time playback via rAF
  useTimePlayback();

  // Auto-zoom to fit visible data on initial load and pill changes
  const lastAutoZoomKey = useRef('');
  useEffect(() => {
    // Collect all visible hex cells
    const cells: string[] = [];
    if (visibility.sr311) cells.push(...sr311Data.map((d) => d.h3Index));
    if (visibility.crash) cells.push(...crashData.map((d) => d.h3Index));

    // Add fire positions
    const fireLats: number[] = [];
    const fireLngs: number[] = [];
    if (visibility.fire) {
      for (const f of fireData) {
        fireLats.push(f.latitude);
        fireLngs.push(f.longitude);
      }
    }

    if (cells.length === 0 && fireLats.length === 0) return;

    // Build a key to avoid re-zooming on every render (only on significant changes)
    const key = `${visibility.sr311}-${visibility.crash}-${visibility.fire}-${cells.length}-${fireLats.length}`;
    if (key === lastAutoZoomKey.current) return;
    lastAutoZoomKey.current = key;

    // Compute bounding box from hex cell centers + fire points
    let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    for (const h3 of cells) {
      try {
        const [lat, lng] = cellToLatLng(h3);
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
      } catch { /* skip invalid */ }
    }
    for (let i = 0; i < fireLats.length; i++) {
      if (fireLats[i] < minLat) minLat = fireLats[i];
      if (fireLats[i] > maxLat) maxLat = fireLats[i];
      if (fireLngs[i] < minLng) minLng = fireLngs[i];
      if (fireLngs[i] > maxLng) maxLng = fireLngs[i];
    }

    if (!isFinite(minLat)) return;

    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    const zoom = zoomForBounds(
      minLat, maxLat, minLng, maxLng,
      window.innerWidth, window.innerHeight,
    );

    flyTo({
      latitude: centerLat,
      longitude: centerLng,
      zoom: Math.max(zoom - 0.5, 10), // slight padding, min zoom 10
      pitch: 55,
      bearing: viewState.bearing ?? -20,
      transitionDuration: 1500,
    });
  }, [visibility.sr311, visibility.crash, visibility.fire, sr311Data, crashData, fireData]);

  const [animTime, setAnimTime] = useState(0);
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    count: number;
  } | null>(null);
  const [hoveredHex, setHoveredHex] = useState<string | null>(null);
  const frameRef = useRef<number>();
  const lastFrameRef = useRef(0);

  // Throttle rAF to ~30fps to reduce re-renders while keeping pulses smooth
  useEffect(() => {
    if (!visibility.fire) return;
    const tick = (now: number) => {
      if (now - lastFrameRef.current > 33) {
        setAnimTime(now);
        lastFrameRef.current = now;
      }
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [visibility.fire]);

  const layers = createLayers(sr311Data, crashData, fireData, visibility, animTime, hoveredHex);

  const onViewStateChange = useCallback(
    ({ viewState: vs }: { viewState: Record<string, unknown> }) => {
      setViewState(vs as Parameters<typeof setViewState>[0]);
    },
    [setViewState],
  );

  const onClick = useCallback(
    (info: { object?: { h3Index?: string } }) => {
      if (info.object?.h3Index) {
        selectHex(info.object.h3Index);
      } else {
        selectHex(null);
      }
    },
    [selectHex],
  );

  const onHover = useCallback(
    (info: { object?: { h3Index?: string; count?: number }; x?: number; y?: number }) => {
      if (info.object?.h3Index && info.x !== undefined && info.y !== undefined) {
        setHoveredHex(info.object.h3Index);
        setHoverInfo({ x: info.x, y: info.y, count: info.object.count ?? 0 });
      } else {
        setHoveredHex(null);
        setHoverInfo(null);
      }
    },
    [],
  );

  return (
    <>
      <DeckGL
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        viewState={viewState as any}
        onViewStateChange={onViewStateChange}
        layers={layers}
        onClick={onClick}
        onHover={onHover}
        controller={true}
        style={{ position: 'absolute', top: '0', left: '0', right: '0', bottom: '0' }}
      >
        <Map mapStyle={MAP_STYLE} />
      </DeckGL>

      {/* Hex hover tooltip */}
      {hoverInfo && (
        <div
          className="pointer-events-none fixed z-30"
          style={{
            left: hoverInfo.x + 12,
            top: hoverInfo.y - 28,
          }}
        >
          <div
            className="font-data font-medium px-2 py-1"
            style={{
              fontSize: 12,
              color: '#F9FAFB',
              background: 'rgba(17, 24, 39, 0.85)',
              backdropFilter: 'blur(8px)',
              borderRadius: 6,
              border: '1px solid rgba(255, 255, 255, 0.1)',
              whiteSpace: 'nowrap',
            }}
          >
            {hoverInfo.count.toLocaleString()}
          </div>
        </div>
      )}
    </>
  );
}
