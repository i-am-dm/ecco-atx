import { app } from './app.js';
import { config } from './config.js';
import { migrate } from './db/index.js';
import { seedIfEmpty, startScheduler } from './ingestion/scheduler.js';

async function main() {
  await migrate();

  app.listen(config.port, () => {
    console.log(`@ecco/server listening on http://localhost:${config.port}`);
  });

  // Seed data then start recurring scheduler
  await seedIfEmpty();
  startScheduler();
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
