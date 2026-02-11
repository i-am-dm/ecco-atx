import { getDb } from './connection.js';

export async function rebuildHexAgg(layer: 'sr311' | 'crash'): Promise<void> {
  const conn = await getDb();
  try {
    await conn.run(`DELETE FROM hex_agg WHERE layer = '${layer}';`);

    if (layer === 'sr311') {
      await conn.run(`
        INSERT INTO hex_agg (h3_index, layer, time_bucket, count, severity_avg, fatal_count, injury_total, top_category)
        SELECT
          h3_index,
          'sr311' AS layer,
          CAST(sr_created_date AS DATE) AS time_bucket,
          COUNT(*) AS count,
          NULL AS severity_avg,
          0 AS fatal_count,
          0 AS injury_total,
          MODE(sr_type_desc) AS top_category
        FROM raw_311
        WHERE h3_index IS NOT NULL
        GROUP BY h3_index, CAST(sr_created_date AS DATE);
      `);
    } else if (layer === 'crash') {
      await conn.run(`
        INSERT INTO hex_agg (h3_index, layer, time_bucket, count, severity_avg, fatal_count, injury_total, top_category)
        SELECT
          h3_index,
          'crash' AS layer,
          CAST(crash_date AS DATE) AS time_bucket,
          COUNT(*) AS count,
          AVG(crash_sev_id) AS severity_avg,
          SUM(CASE WHEN crash_fatal_fl = 'Y' THEN 1 ELSE 0 END) AS fatal_count,
          SUM(tot_injry_cnt) AS injury_total,
          NULL AS top_category
        FROM raw_crash
        WHERE h3_index IS NOT NULL
        GROUP BY h3_index, CAST(crash_date AS DATE);
      `);
    }
  } finally {
    conn.closeSync();
  }
}
