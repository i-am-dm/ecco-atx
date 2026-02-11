import { getDb } from '../db/connection.js';
import { ingest311 } from './ingest-311.js';
import { ingestCrash } from './ingest-crash.js';
import { ingestFire } from './ingest-fire.js';

const INTERVALS = {
  sr311: 6 * 60 * 60 * 1000, // 6 hours
  crash: 12 * 60 * 60 * 1000, // 12 hours
  fire: 5 * 60 * 1000, // 5 minutes
};

// Simple mutex per pipeline
const running = { sr311: false, crash: false, fire: false };

async function getCount(table: string): Promise<number> {
  const conn = await getDb();
  try {
    const reader = await conn.runAndReadAll(
      `SELECT count(*)::INTEGER AS cnt FROM ${table}`,
    );
    const rows = reader.getRowsJson();
    return (rows[0]?.[0] as number) ?? 0;
  } finally {
    conn.closeSync();
  }
}

async function runWithMutex(
  key: keyof typeof running,
  fn: () => Promise<unknown>,
): Promise<void> {
  if (running[key]) {
    console.log(`[scheduler] ${key} already running, skipping`);
    return;
  }
  running[key] = true;
  try {
    await fn();
  } catch (err) {
    console.error(`[scheduler] ${key} ingestion error:`, err);
  } finally {
    running[key] = false;
  }
}

export async function seedIfEmpty(): Promise<void> {
  const count311 = await getCount('raw_311');
  const countCrash = await getCount('raw_crash');
  const countFire = await getCount('raw_fire');

  const tasks: Promise<void>[] = [];

  if (count311 === 0) {
    console.log('[seed] raw_311 is empty, running initial ingestion...');
    tasks.push(runWithMutex('sr311', ingest311));
  } else {
    console.log(`[seed] raw_311 has ${count311} records, skipping seed`);
  }

  if (countCrash === 0) {
    console.log('[seed] raw_crash is empty, running initial ingestion...');
    tasks.push(runWithMutex('crash', ingestCrash));
  } else {
    console.log(`[seed] raw_crash has ${countCrash} records, skipping seed`);
  }

  if (countFire === 0) {
    console.log('[seed] raw_fire is empty, running initial ingestion...');
    tasks.push(runWithMutex('fire', ingestFire));
  } else {
    console.log(`[seed] raw_fire has ${countFire} records, skipping seed`);
  }

  await Promise.all(tasks);
  console.log('[seed] Seed check complete');
}

export function startScheduler(): void {
  console.log('[scheduler] Starting ingestion scheduler');

  setInterval(() => {
    runWithMutex('sr311', ingest311);
  }, INTERVALS.sr311);

  setInterval(() => {
    runWithMutex('crash', ingestCrash);
  }, INTERVALS.crash);

  setInterval(() => {
    runWithMutex('fire', ingestFire);
  }, INTERVALS.fire);
}
