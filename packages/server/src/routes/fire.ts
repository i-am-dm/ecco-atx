import { Router } from 'express';
import type { FirePoint } from '@ecco/shared';
import { getDb } from '../db/connection.js';

const router = Router();

/**
 * GET /api/fire/active
 * Returns FirePoint[] where status contains 'ACTIVE'.
 */
router.get('/active', async (_req, res) => {
  const conn = await getDb();
  try {
    const sql = `
      SELECT incident_number, latitude, longitude, status, published_date::VARCHAR AS published_date
      FROM raw_fire
      WHERE UPPER(status) LIKE '%ACTIVE%'
      ORDER BY published_date DESC;
    `;

    const reader = await conn.runAndReadAll(sql);
    const rows = reader.getRowsJson();

    const result: FirePoint[] = rows.map((row) => ({
      incidentNumber: row[0] as string,
      latitude: row[1] as number,
      longitude: row[2] as number,
      status: 'ACTIVE' as const,
      publishedDate: row[4] as string,
    }));

    res.json(result);
  } finally {
    conn.closeSync();
  }
});

export { router as fireRouter };
