# Blackcoffer Insights Dashboard

A MERN-stack data visualization dashboard for the Blackcoffer test assignment. The backend (Express + MongoDB) serves filtered insights and aggregations; the frontend (React + Vite + D3.js) renders interactive charts driven by sidebar filters.

## Stack
- **MongoDB** (local, via Mongoose)
- **Express** REST API (`/api/insights`, `/api/filters`, `/api/stats`)
- **React 18** + **Vite**
- **D3.js v7** for all visualizations

## Project layout
```
.
├── server/         Express API + Mongoose models + seed script
├── client/         React + D3 dashboard (Vite)
├── jsondata.json   The provided dataset (you must place this here)
└── README.md
```

## Prerequisites
- Node.js 18+ (tested on Node 22)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or set `MONGODB_URI`)
- The `jsondata.json` dataset placed at the project root

## Setup

### 1. Place the dataset
Drop the provided `jsondata.json` at `./jsondata.json` (project root).

### 2. Backend
```bash
cd server
npm install
cp .env.example .env       # adjust MONGODB_URI / PORT if needed
npm run seed               # loads jsondata.json into MongoDB
npm run dev                # starts API on http://localhost:5000
```

### 3. Frontend
```bash
cd client
npm install
npm run dev                # starts Vite on http://localhost:5173
```

Open http://localhost:5173 — Vite proxies `/api/*` to the Express server.

## API endpoints
All endpoints accept the same set of query-string filters: `end_year`, `topic`, `sector`, `region`, `pestle`, `source`, `swot`, `country`, `city`, `start_year`. Omit or set to `all` to skip.

| Endpoint | Description |
|---|---|
| `GET /api/health` | Health probe |
| `GET /api/filters` | Distinct values for every filter field |
| `GET /api/insights?country=India&end_year=2025` | Raw filtered documents (capped at `limit`, default 1000) |
| `GET /api/stats?...` | Pre-aggregated stats: byYear, byCountry, byTopic, byRegion, bySector, byPestle, bySource, bySwot, totals |

## Filters in the dashboard
End Year · Topic · Sector · Region · PEST · Source · SWOT · Country · City — all wired to the same backend filter pipeline.

## Visualizations
- KPI tiles: total records, avg intensity / likelihood / relevance
- Multi-series line: intensity, likelihood, relevance over end year
- Horizontal bars: top countries, regions, sectors, sources
- Donut: PEST and SWOT distribution
- Bubble pack: topics sized by count, coloured by avg relevance

## Notes
- The dataset uses the field `pestle` (not `pest`); the UI labels it "PEST" to match the assignment.
- `swot` is present in some records as an empty string — the chart hides itself when no data is available for the active filters.
- The schema is loose (`strict: false`) so any extra fields in the JSON are preserved.
