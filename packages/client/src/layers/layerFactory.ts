import type { H3CellAggregation, FirePoint, LayerVisibility } from '@ecco/shared';
import { createHex311Layer } from './hex311Layer';
import { createHexCrashLayer } from './hexCrashLayer';
import { createFireBeaconLayers } from './fireBeaconLayer';

export function createLayers(
  sr311Data: H3CellAggregation[],
  crashData: H3CellAggregation[],
  fireData: FirePoint[],
  visibility: LayerVisibility,
  animationTime: number,
  hoveredHex?: string | null,
) {
  return [
    createHex311Layer(sr311Data, visibility.sr311, hoveredHex),
    createHexCrashLayer(crashData, visibility.crash, hoveredHex),
    ...createFireBeaconLayers(fireData, visibility.fire, animationTime),
  ];
}
