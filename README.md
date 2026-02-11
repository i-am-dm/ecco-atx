# ECCO ATX

Urban intelligence platform for Austin, TX built with a TypeScript monorepo.

It ingests Austin open data (311, crashes, fire incidents), stores and aggregates it in DuckDB with H3 indexing, and serves a map-first React UI.

## Demo video

- [Watch release page](https://github.com/i-am-dm/ecco-atx/releases/tag/demo-video-2026-02-11)
- [Direct download (.mov, 317.5 MB)](https://github.com/i-am-dm/ecco-atx/releases/download/demo-video-2026-02-11/ecco-atx-demo-2026-02-11.mov)

## Monorepo layout

```text
.
├─ packages/
│  ├─ client/   # React + Vite + deck.gl map UI
│  ├─ server/   # Express API + ingestion + DuckDB
│  └─ shared/   # Shared types/constants
├─ data/        # Local DuckDB files (gitignored)
└─ .env.example
```

## Tech stack

- Client: React, Vite, deck.gl, maplibre-gl, Zustand
- Server: Node.js, Express, DuckDB, tsx
- Shared: TypeScript package for shared types/constants

## Quick start

### 1. Prerequisites

- Node.js 18+ (Node 20 recommended)
- npm

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment

```bash
cp .env.example .env
```

Optional: set `SOCRATA_APP_TOKEN` in `.env` for higher API rate limits.

### 4. Run in development

```bash
npm run dev
```

This starts:

- Server: `http://localhost:3001`
- Client: `http://localhost:5173`

On startup, the server runs DB migrations, seeds empty tables, and starts background ingestion schedules.

## Environment variables

- `PORT` (default: `3001`) - Express server port
- `DUCKDB_PATH` (default: `./data/ecco.duckdb`) - local DuckDB file path
- `SOCRATA_APP_TOKEN` (optional) - Socrata app token for improved rate limits

See `.env.example` for the template.

## Available scripts

### Root

- `npm run dev` - run server and client concurrently
- `npm run build` - build shared, server, then client
- `npm run seed` - run server seed script

### Workspace scripts

- `npm run dev -w @ecco/server` - run only server
- `npm run dev -w @ecco/client` - run only client
- `npm run build -w @ecco/shared` - build shared package

## API endpoints

- `GET /api/health` - service and table health
- `GET /api/meta` - per-layer record counts and time ranges
- `GET /api/fire/active` - active fire incidents
- `GET /api/hexagons?layer=sr311|crash&from=<ISO>&to=<ISO>[&aggregate=true]`

Example:

```bash
curl "http://localhost:3001/api/hexagons?layer=crash&from=2025-01-01T00:00:00.000Z&to=2025-01-31T23:59:59.999Z&aggregate=true"
```

## Data sources

- 311: `https://data.austintexas.gov/resource/xwdj-i9he.json`
- Crash: `https://data.austintexas.gov/resource/y2wy-tgr5.json`
- Fire: `https://data.austintexas.gov/resource/wpu4-x69d.json`

## Notes

- `data/`, DuckDB files, and local env files are gitignored.
- Server CORS is configured for `http://localhost:5173` in development.
