import express from 'express';
import cors from 'cors';
import type { HealthResponse } from '@ecco/shared';
import { getTableCounts } from './db/index.js';
import { etag } from './middleware/cache.js';
import { errorHandler } from './middleware/error.js';
import { hexagonsRouter } from './routes/hexagons.js';
import { fireRouter } from './routes/fire.js';
import { metaRouter } from './routes/meta.js';

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use(etag());

// Routes
app.use('/api/hexagons', hexagonsRouter);
app.use('/api/fire', fireRouter);
app.use('/api/meta', metaRouter);

app.get('/api/health', async (_req, res) => {
  try {
    const tables = await getTableCounts();
    const response: HealthResponse = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      duckdb: true,
      tables,
    };
    res.json(response);
  } catch (err) {
    const response: HealthResponse = {
      status: 'error',
      timestamp: new Date().toISOString(),
      duckdb: false,
    };
    res.status(503).json(response);
  }
});

// Global error handler (must be last)
app.use(errorHandler);

export { app };
