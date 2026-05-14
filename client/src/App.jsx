import React, { useEffect, useMemo, useState } from 'react';
import Sidebar from './Sidebar.jsx';
import BarChart from './charts/BarChart.jsx';
import LineChart from './charts/LineChart.jsx';
import DonutChart from './charts/DonutChart.jsx';
import BubbleChart from './charts/BubbleChart.jsx';
import { fetchFilters, fetchStats } from './api.js';

const INITIAL_FILTERS = {
  end_year: 'all',
  topic: 'all',
  sector: 'all',
  region: 'all',
  pestle: 'all',
  source: 'all',
  swot: 'all',
  country: 'all',
  city: 'all',
};

export default function App() {
  const [options, setOptions] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchFilters()
      .then(setOptions)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchStats(filters)
      .then((s) => {
        setStats(s);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => setFilters(INITIAL_FILTERS);

  const totals = stats?.totals || { count: 0, avgIntensity: 0, avgLikelihood: 0, avgRelevance: 0 };

  const activeFilterCount = useMemo(
    () => Object.values(filters).filter((v) => v && v !== 'all').length,
    [filters]
  );

  return (
    <div className="app">
      <Sidebar
        options={options}
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      <main className="main">
        <div className="header">
          <h2>Insights Overview</h2>
          <div className="meta">
            {activeFilterCount > 0 ? `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active` : 'No filters applied'}
          </div>
        </div>

        {error && <div style={{ color: '#ff6b6b', marginBottom: 16 }}>Error: {error}</div>}

        <div className="kpi-grid">
          <div className="kpi">
            <div className="label">Records</div>
            <div className="value">{totals.count.toLocaleString()}</div>
          </div>
          <div className="kpi">
            <div className="label">Avg Intensity</div>
            <div className="value">{Number(totals.avgIntensity || 0).toFixed(1)}</div>
          </div>
          <div className="kpi">
            <div className="label">Avg Likelihood</div>
            <div className="value">{Number(totals.avgLikelihood || 0).toFixed(2)}</div>
          </div>
          <div className="kpi">
            <div className="label">Avg Relevance</div>
            <div className="value">{Number(totals.avgRelevance || 0).toFixed(2)}</div>
          </div>
        </div>

        {loading && !stats ? (
          <div className="loading">Loading...</div>
        ) : (
          <div className="grid">
            <div className="card full">
              <h3>Intensity, Likelihood &amp; Relevance by End Year</h3>
              <LineChart
                data={stats?.byYear || []}
                xKey="_id"
                series={[
                  { key: 'intensity', label: 'Intensity', color: '#4f8cff' },
                  { key: 'likelihood', label: 'Likelihood', color: '#ff7a59' },
                  { key: 'relevance', label: 'Relevance', color: '#3fb950' },
                ]}
              />
            </div>

            <div className="card">
              <h3>Top Countries by Record Count</h3>
              <BarChart data={stats?.byCountry || []} horizontal valueLabel="Count" color="#4f8cff" />
            </div>

            <div className="card">
              <h3>Records by Region</h3>
              <BarChart data={stats?.byRegion || []} horizontal valueLabel="Count" color="#ff7a59" />
            </div>

            <div className="card">
              <h3>PEST Distribution</h3>
              <DonutChart data={stats?.byPestle || []} />
            </div>

            <div className="card">
              <h3>Top Sectors</h3>
              <BarChart data={stats?.bySector || []} horizontal valueLabel="Count" color="#a371f7" />
            </div>

            <div className="card full">
              <h3>Topic Cloud (size = count, color = avg relevance)</h3>
              <BubbleChart data={stats?.byTopic || []} />
            </div>

            <div className="card">
              <h3>Sources</h3>
              <BarChart data={stats?.bySource || []} horizontal valueLabel="Count" color="#56d4dd" />
            </div>

            <div className="card">
              <h3>SWOT Distribution</h3>
              {stats?.bySwot?.length > 0 ? (
                <DonutChart data={stats.bySwot} />
              ) : (
                <div style={{ color: '#8a96a3', fontSize: 13, padding: '20px 0' }}>No SWOT data available for current filters.</div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
