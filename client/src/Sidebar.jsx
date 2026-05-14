import React from 'react';

const FILTER_DEFS = [
  { key: 'end_year', label: 'End Year' },
  { key: 'topic', label: 'Topic' },
  { key: 'sector', label: 'Sector' },
  { key: 'region', label: 'Region' },
  { key: 'pestle', label: 'PEST' },
  { key: 'source', label: 'Source' },
  { key: 'swot', label: 'SWOT' },
  { key: 'country', label: 'Country' },
  { key: 'city', label: 'City' },
];

export default function Sidebar({ options, filters, onChange, onReset }) {
  return (
    <aside className="sidebar">
      <h1>Blackcoffer</h1>
      <div className="subtitle">Insights Dashboard</div>

      {FILTER_DEFS.map(({ key, label }) => {
        const vals = options?.[key] || [];
        return (
          <div className="filter-group" key={key}>
            <label>{label}</label>
            <select
              value={filters[key] || 'all'}
              onChange={(e) => onChange(key, e.target.value)}
            >
              <option value="all">All</option>
              {vals.map((v) => (
                <option key={v} value={v}>
                  {v.length > 38 ? v.slice(0, 36) + '…' : v}
                </option>
              ))}
            </select>
          </div>
        );
      })}

      <button className="reset-btn" onClick={onReset}>Reset filters</button>
    </aside>
  );
}
