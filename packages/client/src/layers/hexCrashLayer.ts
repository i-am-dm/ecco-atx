import { H3HexagonLayer } from '@deck.gl/geo-layers';
import type { H3CellAggregation } from '@ecco/shared';

/**
 * Austin crash severity codes (TxDOT CRIS):
 *   0 = Unknown
 *   1 = Incapacitating Injury  (severe)
 *   2 = Non-incapacitating Injury
 *   3 = Possible Injury
 *   4 = Killed / Fatal          (MOST severe -- brightest red)
 *   5 = Not Injured             (LEAST severe -- cool teal)
 *
 * We map each code to a danger weight 0..1, then interpolate a
 * "Midnight Operations" color ramp from cool teal through amber to
 * deep crimson / hot white-pink for fatalities.
 */

// Danger weight per severity code  (0-1, higher = more dangerous)
const SEVERITY_DANGER: Record<number, number> = {
  0: 0.15, // Unknown -- dim neutral
  5: 0.0,  // Not Injured -- coolest
  3: 0.3,  // Possible Injury
  2: 0.55, // Non-incapacitating
  1: 0.8,  // Incapacitating
  4: 1.0,  // Killed -- hottest
};

// Midnight Operations crash ramp: cool teal -> amber -> crimson -> hot pink
// 7 stops for smooth interpolation
const CRASH_COLOR_RAMP: [number, number, number][] = [
  [16, 185, 172],   // #10B9AC  teal        -- not injured / low
  [20, 140, 160],   // #148CA0  dark teal
  [245, 189, 65],   // #F5BD41  warm amber  -- moderate
  [234, 120, 36],   // #EA7824  burnt orange
  [210, 50, 50],    // #D23232  crimson     -- severe
  [175, 20, 40],    // #AF1428  deep crimson
  [255, 60, 100],   // #FF3C64  hot rose    -- fatal
];

/** Linearly interpolate between two RGB triples */
function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

/** Sample the crash color ramp at a continuous 0..1 position */
function sampleRamp(t: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  const maxIdx = CRASH_COLOR_RAMP.length - 1;
  const fIdx = clamped * maxIdx;
  const lo = Math.floor(fIdx);
  const hi = Math.min(lo + 1, maxIdx);
  const frac = fIdx - lo;
  return lerpRgb(CRASH_COLOR_RAMP[lo], CRASH_COLOR_RAMP[hi], frac);
}

/** Convert a severity code to a 0..1 danger weight */
function dangerWeight(severityAvg: number | null): number {
  if (severityAvg == null) return 0.15;
  // If the value is an exact code, use the lookup table.
  // For averages (e.g. 2.7) we linearly interpolate between
  // the two nearest codes.  Since codes are non-monotonic in
  // danger, we map each integer code to its weight and lerp
  // between them based on proximity.
  const lo = Math.floor(severityAvg);
  const hi = Math.ceil(severityAvg);
  const wLo = SEVERITY_DANGER[lo] ?? 0.15;
  const wHi = SEVERITY_DANGER[hi] ?? 0.15;
  const frac = severityAvg - lo;
  return wLo + (wHi - wLo) * frac;
}

export function createHexCrashLayer(
  data: H3CellAggregation[],
  visible: boolean,
  hoveredHex?: string | null,
) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return new H3HexagonLayer<H3CellAggregation>({
    id: 'hex-crash',
    data,
    visible,
    pickable: true,
    filled: true,
    extruded: true,
    coverage: 0.88,
    getHexagon: (d) => d.h3Index,

    getFillColor: (d) => {
      const danger = dangerWeight(d.severityAvg);
      // Blend in density: high-count cells push slightly hotter
      const densityBoost = Math.pow(d.count / maxCount, 0.6) * 0.15;
      const t = Math.min(danger + densityBoost, 1);
      const rgb = sampleRamp(t);
      return [...rgb, 255] as [number, number, number, number];
    },

    getElevation: (d) => {
      // Elevation is driven primarily by COUNT (density = skyline height)
      // with a severity multiplier so dangerous areas pop taller.
      const density = d.count;
      const danger = dangerWeight(d.severityAvg);
      // Map danger 0..1 to multiplier 0.6..2.5  (low-severity still shows, high-severity towers)
      const severityMultiplier = 0.6 + danger * 1.9;
      const base = density * severityMultiplier;
      // Hovered hex pops up 30%
      return hoveredHex && d.h3Index === hoveredHex ? base * 1.3 : base;
    },

    // Tuned for city-skyline look: tall enough to read, not so spiky it clips
    elevationScale: 30,

    material: {
      ambient: 0.64,
      diffuse: 0.7,
      shininess: 48,
      specularColor: [255, 180, 200],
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
