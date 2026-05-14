import mongoose from 'mongoose';

const InsightSchema = new mongoose.Schema(
  {
    end_year: { type: String, default: '' },
    intensity: { type: Number, default: null },
    sector: { type: String, default: '', index: true },
    topic: { type: String, default: '', index: true },
    insight: { type: String, default: '' },
    url: { type: String, default: '' },
    region: { type: String, default: '', index: true },
    start_year: { type: String, default: '' },
    impact: { type: String, default: '' },
    added: { type: String, default: '' },
    published: { type: String, default: '' },
    country: { type: String, default: '', index: true },
    relevance: { type: Number, default: null },
    pestle: { type: String, default: '', index: true },
    source: { type: String, default: '', index: true },
    title: { type: String, default: '' },
    likelihood: { type: Number, default: null },
    city: { type: String, default: '', index: true },
    swot: { type: String, default: '', index: true },
  },
  { strict: false, timestamps: false }
);

export const Insight = mongoose.model('Insight', InsightSchema);
