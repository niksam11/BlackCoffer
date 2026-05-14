const BASE = '/api';

function qs(params) {
  const search = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'all') search.set(k, v);
  });
  const s = search.toString();
  return s ? `?${s}` : '';
}

export async function fetchFilters() {
  const r = await fetch(`${BASE}/filters`);
  if (!r.ok) throw new Error('Failed to load filters');
  return r.json();
}

export async function fetchStats(filters) {
  const r = await fetch(`${BASE}/stats${qs(filters)}`);
  if (!r.ok) throw new Error('Failed to load stats');
  return r.json();
}

export async function fetchInsights(filters) {
  const r = await fetch(`${BASE}/insights${qs(filters)}`);
  if (!r.ok) throw new Error('Failed to load insights');
  return r.json();
}
