import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDB } from './db.js';
import { Insight } from './models/Insight.js';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '..', process.env.DATA_FILE || '../jsondata.json');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blackcoffer';

function normalize(row) {
  const toNum = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
  return {
    end_year: String(row.end_year ?? ''),
    intensity: toNum(row.intensity),
    sector: row.sector ?? '',
    topic: row.topic ?? '',
    insight: row.insight ?? '',
    url: row.url ?? '',
    region: row.region ?? '',
    start_year: String(row.start_year ?? ''),
    impact: String(row.impact ?? ''),
    added: row.added ?? '',
    published: row.published ?? '',
    country: row.country ?? '',
    relevance: toNum(row.relevance),
    pestle: row.pestle ?? '',
    source: row.source ?? '',
    title: row.title ?? '',
    likelihood: toNum(row.likelihood),
    city: row.city ?? '',
    swot: row.swot ?? '',
  };
}

function sanitizeJSON(text) {
  let out = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (escaped) {
        out += c;
        escaped = false;
        continue;
      }
      if (c === '\\') {
        out += c;
        escaped = true;
        continue;
      }
      if (c === '"') {
        out += c;
        inString = false;
        continue;
      }
      if (c === '\n' || c === '\r' || c === '\t') {
        out += ' ';
        continue;
      }
      const code = c.charCodeAt(0);
      if (code < 0x20) {
        out += ' ';
        continue;
      }
      out += c;
    } else {
      out += c;
      if (c === '"') inString = true;
    }
  }
  return out;
}

async function main() {
  if (!fs.existsSync(DATA_FILE)) {
    console.error(`Data file not found at ${DATA_FILE}`);
    process.exit(1);
  }
  const rawText = fs.readFileSync(DATA_FILE, 'utf8');
  let raw;
  try {
    raw = JSON.parse(rawText);
  } catch (err) {
    console.warn(`Initial parse failed (${err.message}); applying sanitizer...`);
    raw = JSON.parse(sanitizeJSON(rawText));
  }
  if (!Array.isArray(raw)) {
    console.error('Expected an array in JSON file');
    process.exit(1);
  }
  console.log(`Loaded ${raw.length} records from ${DATA_FILE}`);

  await connectDB(MONGODB_URI);
  await Insight.deleteMany({});
  console.log('Cleared existing collection');

  const docs = raw.map(normalize);
  const result = await Insight.insertMany(docs, { ordered: false });
  console.log(`Inserted ${result.length} documents`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
