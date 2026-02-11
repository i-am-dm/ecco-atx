export interface H3CellAggregation {
  h3Index: string;
  layer: 'sr311' | 'crash';
  timeBucket: string; // ISO date
  count: number;
  severityAvg: number | null;
  fatalCount: number;
  injuryTotal: number;
  topCategory: string | null;
}

export interface FirePoint {
  incidentNumber: string;
  latitude: number;
  longitude: number;
  status: 'ACTIVE' | 'ARCHIVED';
  publishedDate: string;
}

export interface LayerMeta {
  layer: string;
  recordCount: number;
  timeRange: { min: string; max: string };
  lastIngested: string;
}

export interface MetaResponse {
  layers: LayerMeta[];
}

export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
  duckdb: boolean;
  tables?: Record<string, number>;
}
