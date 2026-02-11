import { Router } from 'express';
import type { H3CellAggregation } from '@ecco/shared';
import { getDb } from '../db/connection.js';

const router = Router();

const VALID_LAYERS = ['sr311', 'crash'] as const;

/**
 * GET /api/hexagons?layer=sr311|crash&from=ISO&to=ISO[&aggregate=true]
 *
 * Returns H3CellAggregation[] from hex_agg table.
 *
 * When aggregate=true:
 *   - Groups by h3_index only (no time_bucket), returning one row per hex
 *   - SUMs counts, fatal_count, injury_total
 *   - Weighted-averages severity_avg (weighted by count)
 *   - Returns h3_index as hex string (e.g. "88489e2761fffff") for deck.gl
 *   - Response is dramatically smaller (~100KB vs ~3.4MB for crash data)
 *
 * Without aggregate (default):
 *   - Returns per-day per-hex rows as before
 *   - h3_index is still converted to hex string format
 */
router.get('/', async (req, res) => {
  const { layer, from, to, aggregate } = req.query;

  // Validate layer
  if (!layer || !VALID_LAYERS.includes(layer as typeof VALID_LAYERS[number])) {
    res.status(400).json({ error: 'Invalid or missing layer param. Must be sr311 or crash', status: 400 });
    return;
  }

  // Validate date params
  if (!from || !to) {
    res.status(400).json({ error: 'Missing from/to date params (ISO format)', status: 400 });
    return;
  }

  const fromDate = new Date(from as string);
  const toDate = new Date(to as string);
  if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
    res.status(400).json({ error: 'Invalid from/to date format. Use ISO 8601', status: 400 });
    return;
  }

  const isAggregate = aggregate === 'true';
  const fromStr = fromDate.toISOString().slice(0, 10);
  const toStr = toDate.toISOString().slice(0, 10);

  const conn = await getDb();
  try {
    let sql: string;

    if (isAggregate) {
      // Aggregated mode: one row per hex with totals across the time range.
      // - printf('%x', ...) converts the decimal h3_index to hex string for deck.gl
      // - Weighted average for severity: SUM(severity_avg * count) / SUM(count)
      // - mode() picks the most frequent top_category across time buckets
      sql = `
        SELECT
          printf('%x', h3_index::UBIGINT) AS h3_index,
          '${layer}' AS layer,
          '' AS time_bucket,
          SUM(count)::INTEGER AS count,
          CASE
            WHEN SUM(CASE WHEN severity_avg IS NOT NULL THEN count ELSE 0 END) > 0
            THEN SUM(COALESCE(severity_avg, 0) * count) / SUM(CASE WHEN severity_avg IS NOT NULL THEN count ELSE 0 END)
            ELSE NULL
          END AS severity_avg,
          SUM(fatal_count)::INTEGER AS fatal_count,
          SUM(injury_total)::INTEGER AS injury_total,
          mode(top_category) AS top_category
        FROM hex_agg
        WHERE layer = '${layer}'
          AND time_bucket >= '${fromStr}'::DATE
          AND time_bucket <= '${toStr}'::DATE
        GROUP BY h3_index
        ORDER BY count DESC;
      `;
    } else {
      // Non-aggregated mode: per-day per-hex rows (original behavior).
      // h3_index is still converted to hex string for consistency.
      sql = `
        SELECT
          printf('%x', h3_index::UBIGINT) AS h3_index,
          layer,
          time_bucket::VARCHAR AS time_bucket,
          count, severity_avg, fatal_count, injury_total, top_category
        FROM hex_agg
        WHERE layer = '${layer}'
          AND time_bucket >= '${fromStr}'::DATE
          AND time_bucket <= '${toStr}'::DATE
        ORDER BY time_bucket;
      `;
    }

    const reader = await conn.runAndReadAll(sql);
    const rows = reader.getRowsJson();

    const result: H3CellAggregation[] = rows.map((row) => ({
      h3Index: row[0] as string,
      layer: row[1] as 'sr311' | 'crash',
      timeBucket: row[2] as string,
      count: row[3] as number,
      severityAvg: row[4] as number | null,
      fatalCount: row[5] as number,
      injuryTotal: row[6] as number,
      topCategory: row[7] as string | null,
    }));

    res.json(result);
  } finally {
    conn.closeSync();
  }
});

export { router as hexagonsRouter };
