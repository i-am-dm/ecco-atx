import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  duckdbPath: process.env.DUCKDB_PATH || './data/ecco.duckdb',
  socrataAppToken: process.env.SOCRATA_APP_TOKEN || '',
};
