import { migrate } from './db/migrate.js';
import { seedIfEmpty } from './ingestion/scheduler.js';

async function main() {
  await migrate();
  await seedIfEmpty();
  console.log('Seed complete');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
