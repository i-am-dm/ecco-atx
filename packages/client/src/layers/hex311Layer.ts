import { H3HexagonLayer } from '@deck.gl/geo-layers';
import type { H3CellAggregation } from '@ecco/shared';
import { HEX_COLOR_RAMP } from '@ecco/shared';

/** Linearly interpolate between two RGB triples */
function lerpRgb(
  a: readonly [number, number, number] | readonly number[],
  b: readonly [number, number, number] | readonly number[],
  t: number,
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

/** Sample the HEX_COLOR_RAMP with smooth interpolation at position t (0..1) */
function sampleRamp(t: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  const maxIdx = HEX_COLOR_RAMP.length - 1;
  const fIdx = clamped * maxIdx;
  const lo = Math.floor(fIdx);
  const hi = Math.min(lo + 1, maxIdx);
  const frac = fIdx - lo;
  return lerpRgb(HEX_COLOR_RAMP[lo], HEX_COLOR_RAMP[hi], frac);
}

export function createHex311Layer(
  data: H3CellAggregation[],
  visible: boolean,
  hoveredHex?: string | null,
) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return new H3HexagonLayer<H3CellAggregation>({
    id: 'hex-311',
    data,
    visible,
    pickable: true,
    filled: true,
    extruded: true,
    coverage: 0.88,
    getHexagon: (d) => d.h3Index,
    getFillColor: (d) => {
      // Use a power curve so low-count cells stay dark and high-count cells
      // pop into the vivid fuchsia range -- avoids the "everything looks blue" problem
      const t = Math.pow(d.count / maxCount, 0.55);
      const rgb = sampleRamp(t);
      return [...rgb, 255] as [number, number, number, number];
    },
    getElevation: (d) => {
      const base = d.count;
      return hoveredHex && d.h3Index === hoveredHex ? base * 1.3 : base;
    },
    elevationScale: 22,
    material: {
      ambient: 0.6,
      diffuse: 0.65,
      shininess: 44,
      specularColor: [180, 140, 255],
    },
    transitions: {
      getElevation: 200,
      getFillColor: 350,
    },
    updateTriggers: {
      getFillColor: [data.length],
      getElevation: [data.length, hoveredHex],
    },
  });
}
