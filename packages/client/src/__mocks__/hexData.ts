import type { H3CellAggregation, FirePoint } from '@ecco/shared';
import { latLngToCell, gridDisk } from 'h3-js';

// Generate H3 cells around Austin center
const centerCell = latLngToCell(30.2672, -97.7431, 8);
const cells = gridDisk(centerCell, 5); // ~91 cells

export const mock311Data: H3CellAggregation[] = cells.map((h3Index, i) => ({
  h3Index,
  layer: 'sr311' as const,
  timeBucket: '2024-01-15',
  count: Math.floor(Math.random() * 200) + 5,
  severityAvg: null,
  fatalCount: 0,
  injuryTotal: 0,
  topCategory: ['Street & Bridge Concern', 'Animal Services', 'Code Compliance', 'Parks & Rec'][i % 4],
}));

export const mockCrashData: H3CellAggregation[] = cells.slice(0, 60).map((h3Index, i) => ({
  h3Index,
  layer: 'crash' as const,
  timeBucket: '2024-01-15',
  count: Math.floor(Math.random() * 50) + 1,
  severityAvg: Math.random() * 4 + 1,
  fatalCount: Math.random() > 0.9 ? 1 : 0,
  injuryTotal: Math.floor(Math.random() * 10),
  topCategory: null,
}));

export const mockFireData: FirePoint[] = [
  { incidentNumber: 'F2024-001', latitude: 30.28, longitude: -97.73, status: 'ACTIVE', publishedDate: new Date().toISOString() },
  { incidentNumber: 'F2024-002', latitude: 30.25, longitude: -97.76, status: 'ACTIVE', publishedDate: new Date().toISOString() },
  { incidentNumber: 'F2024-003', latitude: 30.30, longitude: -97.70, status: 'ACTIVE', publishedDate: new Date().toISOString() },
  { incidentNumber: 'F2024-004', latitude: 30.22, longitude: -97.78, status: 'ARCHIVED', publishedDate: '2024-01-10T00:00:00Z' },
  { incidentNumber: 'F2024-005', latitude: 30.27, longitude: -97.68, status: 'ARCHIVED', publishedDate: '2024-01-08T00:00:00Z' },
];
