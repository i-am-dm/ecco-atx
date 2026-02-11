import { SOCRATA_ENDPOINTS, H3_RESOLUTION } from '@ecco/shared';
import type { Raw311Record } from '@ecco/shared';
import { getDb } from '../db/connection.js';
import { rebuildHexAgg } from '../db/migrations.js';
import { config } from '../config.js';
import { fetchSocrataPages } from './socrata-client.js';
import { parseCoord, isValidCoord, sqlStr, sqlNum } from './normalizer.js';

export async function ingest311(): Promise<number> {
  const conn = await getDb();
  let totalInserted = 0;

  try {
    // Get watermark
    const reader = await conn.runAndReadAll(
      `SELECT MAX(sr_created_date)::VARCHAR AS wm FROM raw_311`,
    );
    const rows = reader.getRowsJson();
    const watermark = rows[0]?.[0] as string | null;

    // Build query params
    const $where = watermark ? `sr_created_date > '${watermark}'` : undefined;

    console.log(`[311] Starting ingestion${watermark ? ` from watermark ${watermark}` : ' (full)'}...`);

    for await (const page of fetchSocrataPages<Raw311Record>(
      SOCRATA_ENDPOINTS.sr311,
      {
        $where,
        $order: 'sr_created_date ASC',
      },
      config.socrataAppToken || undefined,
    )) {
      // Build batch insert values
      const valueRows: string[] = [];

      for (const rec of page) {
        const lat = parseCoord(rec.sr_location_lat);
        const lng = parseCoord(rec.sr_location_long);

        if (lat == null || lng == null || !isValidCoord(lat, lng)) continue;

        const id = rec.sr_number ?? `${rec.sr_type_desc}_${rec.sr_created_date}_${lat}_${lng}`;

        valueRows.push(
          `(${sqlStr(id)}, ${sqlStr(rec.sr_type_desc || null)}, ${sqlStr(rec.sr_type_desc)}, ` +
          `${sqlStr(rec.sr_created_date)}::TIMESTAMP, ${sqlStr(rec.sr_updated_date)}::TIMESTAMP, ` +
          `${sqlStr(rec.sr_status_desc)}, ${sqlNum(lat)}, ${sqlNum(lng)}, ` +
          `h3_latlng_to_cell(${sqlNum(lat)}, ${sqlNum(lng)}, ${H3_RESOLUTION}))`,
        );
      }

      if (valueRows.length === 0) continue;

      const sql =
        `INSERT OR IGNORE INTO raw_311 (id, sr_type_code, sr_type_desc, sr_created_date, sr_updated_date, sr_status, latitude, longitude, h3_index) VALUES\n` +
        valueRows.join(',\n') +
        ';';

      await conn.run(sql);
      totalInserted += valueRows.length;
      console.log(`[311] Inserted batch of ${valueRows.length} records (total: ${totalInserted})`);
    }
  } finally {
    conn.closeSync();
  }

  if (totalInserted > 0) {
    console.log(`[311] Rebuilding hex aggregation...`);
    await rebuildHexAgg('sr311');
  }

  console.log(`[311] Ingestion complete: ${totalInserted} records`);
  return totalInserted;
}
