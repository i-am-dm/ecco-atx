import { SOCRATA_ENDPOINTS, H3_RESOLUTION } from '@ecco/shared';
import type { RawCrashRecord } from '@ecco/shared';
import { getDb } from '../db/connection.js';
import { rebuildHexAgg } from '../db/migrations.js';
import { config } from '../config.js';
import { fetchSocrataPages } from './socrata-client.js';
import { parseCoord, isValidCoord, sqlStr, sqlNum, parseIntSafe } from './normalizer.js';

export async function ingestCrash(): Promise<number> {
  const conn = await getDb();
  let totalInserted = 0;

  try {
    // Get watermark
    const reader = await conn.runAndReadAll(
      `SELECT MAX(crash_date)::VARCHAR AS wm FROM raw_crash`,
    );
    const rows = reader.getRowsJson();
    const watermark = rows[0]?.[0] as string | null;

    const $where = watermark ? `crash_timestamp_ct > '${watermark}'` : undefined;

    console.log(`[crash] Starting ingestion${watermark ? ` from watermark ${watermark}` : ' (full)'}...`);

    for await (const page of fetchSocrataPages<RawCrashRecord>(
      SOCRATA_ENDPOINTS.crash,
      {
        $where,
        $order: 'crash_timestamp_ct ASC',
      },
      config.socrataAppToken || undefined,
    )) {
      const valueRows: string[] = [];

      for (const rec of page) {
        const lat = parseCoord(rec.latitude);
        const lng = parseCoord(rec.longitude);

        if (lat == null || lng == null || !isValidCoord(lat, lng)) continue;

        const crashId = rec.cris_crash_id;
        if (!crashId) continue;

        const sevId = parseIntSafe(rec.crash_sev_id) ?? 0;
        const fatalFl = rec.crash_fatal_fl === true ? 'Y' : 'N';
        const injryCnt = parseIntSafe(rec.tot_injry_cnt) ?? 0;
        const deathCnt = parseIntSafe(rec.death_cnt) ?? 0;

        // Extract date and time from crash_timestamp_ct (e.g. "2024-08-05T18:06:00.000")
        const ts = rec.crash_timestamp_ct || '';
        const datePart = ts.split('T')[0] || ts;
        const timePart = ts.split('T')[1]?.substring(0, 8) || '00:00:00';

        valueRows.push(
          `(${sqlStr(crashId)}, ${sqlNum(sevId)}, ${sqlStr(fatalFl)}, ` +
          `${sqlNum(lat)}, ${sqlNum(lng)}, ` +
          `h3_latlng_to_cell(${sqlNum(lat)}, ${sqlNum(lng)}, ${H3_RESOLUTION}), ` +
          `${sqlStr(datePart)}::DATE, ${sqlStr(timePart)}, ` +
          `${sqlNum(injryCnt)}, ${sqlNum(deathCnt)})`,
        );
      }

      if (valueRows.length === 0) continue;

      const sql =
        `INSERT OR IGNORE INTO raw_crash (crash_id, crash_sev_id, crash_fatal_fl, latitude, longitude, h3_index, crash_date, crash_time, tot_injry_cnt, death_cnt) VALUES\n` +
        valueRows.join(',\n') +
        ';';

      await conn.run(sql);
      totalInserted += valueRows.length;
      console.log(`[crash] Inserted batch of ${valueRows.length} records (total: ${totalInserted})`);
    }
  } finally {
    conn.closeSync();
  }

  if (totalInserted > 0) {
    console.log(`[crash] Rebuilding hex aggregation...`);
    await rebuildHexAgg('crash');
  }

  console.log(`[crash] Ingestion complete: ${totalInserted} records`);
  return totalInserted;
}
