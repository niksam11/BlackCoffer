# Building a MERN + D3 Data Visualization Dashboard

**Blackcoffer Test Assignment — Author: Nikhil**

## 1. Objective

Blackcoffer provided a JSON dataset of 1,000 strategic-insight records spanning years 2016–2030+, multiple PEST categories, sectors, regions, countries and topics. The task: stand up a full-stack dashboard that loads this data into a database, exposes it through an API, and renders interactive, filterable visualizations.

Every chart had to be driven by the same database, and the dashboard had to support a fixed set of filters (End Year, Topics, Sector, Region, PEST, Source, SWOT, Country, City) — plus any extras that added analytical value.

## 2. Tech stack & rationale

| Layer | Choice | Why |
|---|---|---|
| Database | **MongoDB** (local, via Mongoose) | The source data is JSON with inconsistent fields and empty strings; a loose-schema document store fits naturally. |
| Backend | **Node.js + Express** | Lightweight, fast to spin up, perfect match for a JSON API over MongoDB. |
| ODM | **Mongoose 8** | Schema definition with `strict: false` so extra fields are preserved, plus indexes on every filterable field for fast aggregation. |
| Frontend | **React 18 + Vite** | Vite gives near-instant HMR and a tiny config. React makes the chart-per-card layout straightforward. |
| Charts | **D3.js v7** | Assignment recommended D3 explicitly. Hand-built SVG charts give full control over tooltips, axes, color scales, and animations. |
| Styling | Hand-written CSS (dark theme) | Avoids dragging in a UI library; keeps the bundle small and the look consistent. |

## 3. Architecture

```
┌─────────────────────┐      ┌──────────────────────┐      ┌──────────────────┐
│   React + D3 (UI)   │ ───▶ │  Express REST API    │ ───▶ │     MongoDB       │
│   localhost:5173    │      │   localhost:5000     │      │   localhost:27017 │
└─────────────────────┘      └──────────────────────┘      └──────────────────┘
        │
        └── Vite dev server proxies /api/* to Express
```

**Data flow:**
1. `npm run seed` reads `jsondata.json`, normalizes each record (coerces numeric fields, defaults empty strings) and bulk-inserts into the `insights` collection.
2. The browser asks the API for distinct filter values once, and asks for fresh aggregations every time a filter changes.
3. All charts read from the same `/api/stats` response — one round-trip per filter change rather than one per chart.

## 4. The API

Three endpoints, all sharing one filter-builder so the contract is consistent:

| Endpoint | Purpose |
|---|---|
| `GET /api/health` | Liveness probe. |
| `GET /api/filters` | Returns distinct values for every filterable field — drives the sidebar dropdowns. |
| `GET /api/stats?<filters>` | Returns pre-aggregated buckets: byYear, byCountry, byTopic, byRegion, bySector, byPestle, bySource, bySwot, plus overall totals. |
| `GET /api/insights?<filters>` | Raw filtered documents (capped at `limit`, default 1000), useful for drill-downs. |

All endpoints accept the same query-string filters: `end_year`, `topic`, `sector`, `region`, `pestle`, `source`, `swot`, `country`, `city`. Setting any to `all` or omitting it skips that filter — meaning the same backend serves both the global view and any combination of narrowed views without code duplication.

### Aggregation example

The `byPestle` slice is one MongoDB aggregation pipeline:

```js
Insight.aggregate([
  { $match: filter },
  { $match: { pestle: { $ne: '' } } },
  { $group: { _id: '$pestle', count: { $sum: 1 } } },
  { $sort: { count: -1 } },
]);
```

All nine aggregations run in parallel via `Promise.all` so a filter change feels instantaneous even though MongoDB is doing nine passes.

## 5. The dashboard

### Filters (sidebar)
Nine native `<select>` filters — End Year, Topic, Sector, Region, PEST, Source, SWOT, Country, City — plus a Reset button. Filters are mutually composable: pick `pestle = Economic` and `country = India` and every chart updates together.

### KPI tiles
Four headline numbers at the top: **records, avg intensity, avg likelihood, avg relevance**. These recompute under filters, so they are the fastest way to read "how big is this slice?"

### Charts (D3, eight cards)

| # | Chart | What it shows |
|---|---|---|
| 1 | Multi-series line | Intensity, Likelihood, and Relevance averaged per End Year — the assignment's three core metrics on one chart. |
| 2 | Horizontal bar | Top 15 countries by record count. |
| 3 | Horizontal bar | Records per region. |
| 4 | Donut | PEST distribution (Industries, Economic, Political, …). |
| 5 | Horizontal bar | Top 12 sectors. |
| 6 | Bubble pack | Top 20 topics; circle size = record count, color = avg relevance. |
| 7 | Horizontal bar | Top 12 sources. |
| 8 | Donut | SWOT distribution (falls back to a placeholder if no SWOT data is present after filtering). |

Every chart has a custom hover tooltip and uses a shared color palette. The layout is a CSS grid that collapses to a single column below 1100 px.

## 6. Insights I noticed while building

A few things the data clearly says, just from the default (unfiltered) view:

- **Energy dominates the corpus.** Out of 1,000 records, ~344 are tagged PEST = Industries and oil/gas topics dwarf everything else. This is not a balanced market dataset — it's a strategic-insights dataset where energy was the focus of collection.
- **The United States is over-represented.** 112 of 1,000 records (>11%) reference the USA; the next country, Russia, has 25. Geographic skew matters when reading the country-level intensity chart.
- **`swot` and `city` are empty everywhere.** The assignment lists both as required filters, but the source data simply has no values for them. Rather than hide the controls, the dashboard surfaces them with empty option lists and a "no data" placeholder on the SWOT chart — honest about what the data does and doesn't say.
- **Intensity is much higher in records that have an `end_year`.** Records with no end year tend to be short news items; records with an explicit horizon (e.g., 2027, 2040) have intensities in the 16–72 range. The line chart visualizes this immediately.

## 7. Challenges & how I handled them

**Malformed JSON.** The provided file contained an unescaped `\r\n` inside one of the string values (`"Univer\r\nsity Chronicle"`). Strict `JSON.parse` choked. I wrote a small character-by-character sanitizer that walks the string, tracks whether the cursor is inside a quoted value, and replaces any control character with a space — only inside strings, never touching structural newlines. The seed script tries a clean parse first and only falls back to the sanitizer if needed, so a corrected file will still go through the fast path.

**Field naming mismatch (`pest` vs `pestle`).** The assignment asks for a "PEST filter", but the dataset uses `pestle`. The UI labels the control "PEST" while the API and storage use the dataset's actual field name — a thin label-vs-field separation that keeps the data faithful and the UI matching the brief.

**Filter combinatorics.** With nine filters, encoding each chart's query individually would have been brittle. Defining a single `buildFilter(query)` helper on the server and a matching `qs(filters)` helper on the client meant adding a new filter only takes two lines.

## 8. How to run

Prerequisites: Node 18+, MongoDB running on `mongodb://127.0.0.1:27017`.

```bash
# 1. Place jsondata.json at the project root
# 2. Backend
cd server
npm install
cp .env.example .env
npm run seed              # loads 1,000 records into MongoDB
npm run dev               # API on http://localhost:5000

# 3. Frontend (new terminal)
cd client
npm install
npm run dev               # dashboard on http://localhost:5173
```

Open http://localhost:5173 — Vite proxies `/api/*` to the Express server.

## 9. Project layout

```
.
├── server/                      # Express + Mongoose
│   ├── src/
│   │   ├── index.js             # app entry, CORS, error handler
│   │   ├── db.js                # Mongoose connect helper
│   │   ├── models/Insight.js    # loose-schema model + indexes
│   │   ├── routes/insights.js   # /filters /stats /insights
│   │   └── seed.js              # JSON loader + sanitizer
│   ├── .env.example
│   └── package.json
├── client/                      # React + Vite + D3
│   ├── src/
│   │   ├── App.jsx              # layout, state, KPI tiles, chart cards
│   │   ├── Sidebar.jsx          # 9 filter dropdowns + reset
│   │   ├── api.js               # fetch helpers
│   │   ├── styles.css           # dark theme, responsive grid
│   │   └── charts/              # BarChart, LineChart, DonutChart, BubbleChart
│   ├── vite.config.js           # /api proxy
│   └── package.json
├── jsondata.json                # source data (1,000 records)
└── README.md
```

## 10. What I would add given more time

- **A geographic choropleth.** D3 + a world-topojson with country-level intensity would replace the country bar chart with something far more readable.
- **Drill-through.** Clicking a bar or arc could populate the corresponding filter, removing one step from "I want to see records about oil in India."
- **Server-side text search.** A `?q=` parameter on `/api/insights` for keyword search across `title` and `insight`.
- **Containerization.** A `docker-compose.yml` would let a reviewer run everything with one command.

---

**Built by:** Nikhil  
**Stack:** MongoDB · Express · React · D3.js  
**Repository:** _add your GitHub link here before submission_  
**Live demo:** _optional — Vercel/Render link if you deploy_
