import { DuckDBInstance, DuckDBConnection } from '@duckdb/node-api';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from '../config.js';

let instance: DuckDBInstance | null = null;

export async function getDb(): Promise<DuckDBConnection> {
  if (!instance) {
    // Ensure parent directory exists for the DuckDB file
    mkdirSync(dirname(config.duckdbPath), { recursive: true });
    instance = await DuckDBInstance.create(config.duckdbPath);
  }
  return instance.connect();
}

export async function closeDb(): Promise<void> {
  if (instance) {
    instance.closeSync();
    instance = null;
  }
}
