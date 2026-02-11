import { Router } from 'express';
import type { MetaResponse, LayerMeta } from '@ecco/shared';
import { getDb } from '../db/connection.js';

const router = Router();

/**
 * GET /api/meta
 * Per-layer stats: record count, time range, last ingested timestamp.
 */
router.get('/', async (_req, res) => {
  const conn = await getDb();
  try {
    const layers: LayerMeta[] = [];

    // 311 stats
    const sr311 = await conn.runAndReadAll(`
      SELECT
        count(*)::INTEGER AS cnt,
        MIN(sr_created_date)::VARCHAR AS min_date,
        MAX(sr_created_date)::VARCHAR AS max_date,
        MAX(sr_updated_date)::VARCHAR AS last_ingested
      FROM raw_311;
    `);
    const sr311Row = sr311.getRowsJson()[0];
    layers.push({
      layer: 'sr311',
      recordCount: (sr311Row?.[0] as number) ?? 0,
      timeRange: {
        min: (sr311Row?.[1] as string) ?? '',
        max: (sr311Row?.[2] as string) ?? '',
      },
      lastIngested: (sr311Row?.[3] as string) ?? '',
    });

    // Crash stats
    const crash = await conn.runAndReadAll(`
      SELECT
        count(*)::INTEGER AS cnt,
        MIN(crash_date)::VARCHAR AS min_date,
        MAX(crash_date)::VARCHAR AS max_date,
        MAX(crash_date)::VARCHAR AS last_ingested
      FROM raw_crash;
    `);
    const crashRow = crash.getRowsJson()[0];
    layers.push({
      layer: 'crash',
      recordCount: (crashRow?.[0] as number) ?? 0,
      timeRange: {
        min: (crashRow?.[1] as string) ?? '',
        max: (crashRow?.[2] as string) ?? '',
      },
      lastIngested: (crashRow?.[3] as string) ?? '',
    });

    // Fire stats
    const fire = await conn.runAndReadAll(`
      SELECT
        count(*)::INTEGER AS cnt,
        MIN(published_date)::VARCHAR AS min_date,
        MAX(published_date)::VARCHAR AS max_date,
        MAX(published_date)::VARCHAR AS last_ingested
      FROM raw_fire;
    `);
    const fireRow = fire.getRowsJson()[0];
    layers.push({
      layer: 'fire',
      recordCount: (fireRow?.[0] as number) ?? 0,
      timeRange: {
        min: (fireRow?.[1] as string) ?? '',
        max: (fireRow?.[2] as string) ?? '',
      },
      lastIngested: (fireRow?.[3] as string) ?? '',
    });

    const response: MetaResponse = { layers };
    res.json(response);
  } finally {
    conn.closeSync();
  }
});

export { router as metaRouter };
