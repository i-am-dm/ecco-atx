import { SOCRATA_ENDPOINTS } from '@ecco/shared';
import type { RawFireIncident } from '@ecco/shared';
import { getDb } from '../db/connection.js';
import { config } from '../config.js';
import { fetchSocrataPages } from './socrata-client.js';
import { parseCoord, isValidCoord, sqlStr, sqlNum } from './normalizer.js';

export async function ingestFire(): Promise<number> {
  const conn = await getDb();
  let totalInserted = 0;

  try {
    console.log(`[fire] Starting full ingestion...`);

    for await (const page of fetchSocrataPages<RawFireIncident>(
      SOCRATA_ENDPOINTS.fire,
      {
        $order: 'published_date DESC',
      },
      config.socrataAppToken || undefined,
    )) {
      const valueRows: string[] = [];

      for (const rec of page) {
        const lat = parseCoord(rec.latitude);
        const lng = parseCoord(rec.longitude);

        if (lat == null || lng == null || !isValidCoord(lat, lng)) continue;

        valueRows.push(
          `(${sqlStr(rec.traffic_report_id)}, ${sqlStr(rec.traffic_report_status)}, ` +
          `${sqlNum(lat)}, ${sqlNum(lng)}, ` +
          `${sqlStr(rec.published_date)}::TIMESTAMP)`,
        );
      }

      if (valueRows.length === 0) continue;

      const sql =
        `INSERT INTO raw_fire (incident_number, status, latitude, longitude, published_date) VALUES\n` +
        valueRows.join(',\n') +
        '\nON CONFLICT(incident_number) DO UPDATE SET ' +
        'status = excluded.status, published_date = excluded.published_date;';

      await conn.run(sql);
      totalInserted += valueRows.length;
      console.log(`[fire] Upserted batch of ${valueRows.length} records (total: ${totalInserted})`);
    }
  } finally {
    conn.closeSync();
  }

  console.log(`[fire] Ingestion complete: ${totalInserted} records`);
  return totalInserted;
}
