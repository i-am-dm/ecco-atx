import type { DuckDBConnection } from '@duckdb/node-api';
import { getDb } from './connection.js';

const INSTALL_H3 = `INSTALL h3 FROM community;`;
const LOAD_H3 = `LOAD h3;`;

const CREATE_RAW_311 = `
CREATE TABLE IF NOT EXISTS raw_311 (
  id                VARCHAR PRIMARY KEY,
  sr_type_code      VARCHAR,
  sr_type_desc      VARCHAR,
  sr_created_date   TIMESTAMP,
  sr_updated_date   TIMESTAMP,
  sr_status         VARCHAR,
  latitude          DOUBLE,
  longitude         DOUBLE,
  h3_index          VARCHAR
);
`;

const CREATE_RAW_CRASH = `
CREATE TABLE IF NOT EXISTS raw_crash (
  crash_id          VARCHAR PRIMARY KEY,
  crash_sev_id      INTEGER,
  crash_fatal_fl    VARCHAR,
  latitude          DOUBLE,
  longitude         DOUBLE,
  h3_index          VARCHAR,
  crash_date        TIMESTAMP,
  crash_time        VARCHAR,
  tot_injry_cnt     INTEGER,
  death_cnt         INTEGER
);
`;

const CREATE_RAW_FIRE = `
CREATE TABLE IF NOT EXISTS raw_fire (
  incident_number   VARCHAR PRIMARY KEY,
  status            VARCHAR,
  latitude          DOUBLE,
  longitude         DOUBLE,
  published_date    TIMESTAMP
);
`;

const CREATE_HEX_AGG = `
CREATE TABLE IF NOT EXISTS hex_agg (
  h3_index        VARCHAR,
  layer           VARCHAR,
  time_bucket     DATE,
  count           INTEGER,
  severity_avg    DOUBLE,
  fatal_count     INTEGER,
  injury_total    INTEGER,
  top_category    VARCHAR,
  PRIMARY KEY (h3_index, layer, time_bucket)
);
`;

const CREATE_HEX_AGG_INDEX = `
CREATE INDEX IF NOT EXISTS idx_hex_agg_layer_time
  ON hex_agg (layer, time_bucket);
`;

async function exec(conn: DuckDBConnection, sql: string): Promise<void> {
  await conn.run(sql);
}

export async function migrate(): Promise<void> {
  const conn = await getDb();
  try {
    // Install and load H3 extension
    await exec(conn, INSTALL_H3);
    await exec(conn, LOAD_H3);

    // Create tables
    await exec(conn, CREATE_RAW_311);
    await exec(conn, CREATE_RAW_CRASH);
    await exec(conn, CREATE_RAW_FIRE);
    await exec(conn, CREATE_HEX_AGG);

    // Create indexes
    await exec(conn, CREATE_HEX_AGG_INDEX);

    console.log('Migration complete: all tables created, H3 extension loaded');
  } finally {
    conn.closeSync();
  }
}

/**
 * Get row counts for all tables (used by health check).
 */
export async function getTableCounts(): Promise<Record<string, number>> {
  const conn = await getDb();
  try {
    const tables = ['raw_311', 'raw_crash', 'raw_fire', 'hex_agg'];
    const counts: Record<string, number> = {};
    for (const table of tables) {
      const reader = await conn.runAndReadAll(`SELECT count(*)::INTEGER as cnt FROM ${table}`);
      const val = reader.getRowsJson();
      counts[table] = (val[0]?.[0] as number) ?? 0;
    }
    return counts;
  } finally {
    conn.closeSync();
  }
}
