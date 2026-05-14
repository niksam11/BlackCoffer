import { Router } from 'express';
import { Insight } from '../models/Insight.js';

const router = Router();

const FILTERABLE = [
  'end_year',
  'topic',
  'sector',
  'region',
  'pestle',
  'source',
  'swot',
  'country',
  'city',
  'start_year',
];

function buildFilter(query) {
  const filter = {};
  for (const key of FILTERABLE) {
    const value = query[key];
    if (value !== undefined && value !== '' && value !== 'all') {
      filter[key] = value;
    }
  }
  return filter;
}

router.get('/insights', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
    const limit = Math.min(parseInt(req.query.limit, 10) || 1000, 5000);
    const docs = await Insight.find(filter).limit(limit).lean();
    res.json(docs);
  } catch (err) {
    next(err);
  }
});

router.get('/filters', async (_req, res, next) => {
  try {
    const fields = ['end_year', 'topic', 'sector', 'region', 'pestle', 'source', 'swot', 'country', 'city'];
    const results = await Promise.all(
      fields.map(async (f) => {
        const vals = await Insight.distinct(f);
        return [f, vals.filter((v) => v !== null && v !== '').sort()];
      })
    );
    res.json(Object.fromEntries(results));
  } catch (err) {
    next(err);
  }
});

router.get('/stats', async (req, res, next) => {
  try {
    const match = buildFilter(req.query);
    const [byYear, byCountry, byTopic, byRegion, bySector, byPestle, bySource, bySwot, totals] = await Promise.all([
      Insight.aggregate([
        { $match: match },
        { $match: { end_year: { $ne: '' } } },
        { $group: { _id: '$end_year', intensity: { $avg: '$intensity' }, likelihood: { $avg: '$likelihood' }, relevance: { $avg: '$relevance' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Insight.aggregate([
        { $match: match },
        { $match: { country: { $ne: '' } } },
        { $group: { _id: '$country', intensity: { $avg: '$intensity' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 15 },
      ]),
      Insight.aggregate([
        { $match: match },
        { $match: { topic: { $ne: '' } } },
        { $group: { _id: '$topic', relevance: { $avg: '$relevance' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 20 },
      ]),
      Insight.aggregate([
        { $match: match },
        { $match: { region: { $ne: '' } } },
        { $group: { _id: '$region', intensity: { $avg: '$intensity' }, likelihood: { $avg: '$likelihood' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Insight.aggregate([
        { $match: match },
        { $match: { sector: { $ne: '' } } },
        { $group: { _id: '$sector', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 12 },
      ]),
      Insight.aggregate([
        { $match: match },
        { $match: { pestle: { $ne: '' } } },
        { $group: { _id: '$pestle', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Insight.aggregate([
        { $match: match },
        { $match: { source: { $ne: '' } } },
        { $group: { _id: '$source', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 12 },
      ]),
      Insight.aggregate([
        { $match: match },
        { $match: { swot: { $ne: '' } } },
        { $group: { _id: '$swot', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Insight.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            avgIntensity: { $avg: '$intensity' },
            avgLikelihood: { $avg: '$likelihood' },
            avgRelevance: { $avg: '$relevance' },
          },
        },
      ]),
    ]);

    res.json({
      byYear,
      byCountry,
      byTopic,
      byRegion,
      bySector,
      byPestle,
      bySource,
      bySwot,
      totals: totals[0] || { count: 0, avgIntensity: 0, avgLikelihood: 0, avgRelevance: 0 },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
