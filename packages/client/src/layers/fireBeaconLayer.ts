import { ScatterplotLayer } from '@deck.gl/layers';
import type { FirePoint } from '@ecco/shared';

export function createFireBeaconLayers(data: FirePoint[], visible: boolean, time: number) {
  const active = data.filter((d) => d.status === 'ACTIVE');

  // Pulse animations (0-1 cycle)
  const pulse1 = (time % 2000) / 2000;
  const pulse2 = ((time + 500) % 3000) / 3000;

  return [
    // Outer ring (ACTIVE only) — 6→40px over 3s, 500ms offset, 0.1 opacity
    new ScatterplotLayer<FirePoint>({
      id: 'fire-outer-ring',
      data: active,
      visible,
      pickable: false,
      getPosition: (d) => [d.longitude, d.latitude],
      getRadius: 6 + pulse2 * 34,
      getFillColor: [255, 107, 53, Math.floor(25 * (1 - pulse2))],
      radiusUnits: 'pixels' as const,
    }),
    // Middle ring (ACTIVE only) — 6→24px over 2s, 0.3 opacity
    new ScatterplotLayer<FirePoint>({
      id: 'fire-middle-ring',
      data: active,
      visible,
      pickable: false,
      getPosition: (d) => [d.longitude, d.latitude],
      getRadius: 6 + pulse1 * 18,
      getFillColor: [255, 107, 53, Math.floor(76 * (1 - pulse1))],
      radiusUnits: 'pixels' as const,
    }),
    // Core dot — solid 6px, ARCHIVED static and dimmer
    new ScatterplotLayer<FirePoint>({
      id: 'fire-core',
      data,
      visible,
      pickable: true,
      getPosition: (d) => [d.longitude, d.latitude],
      getRadius: (d) => (d.status === 'ACTIVE' ? 6 : 4),
      getFillColor: (d) =>
        d.status === 'ACTIVE'
          ? [255, 107, 53, 255]
          : [255, 107, 53, 80],
      radiusUnits: 'pixels' as const,
    }),
  ];
}
