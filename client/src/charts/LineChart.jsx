import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { showTip, hideTip } from './tooltip';

export default function LineChart({ data, xKey = '_id', series = [], height = 280 }) {
  const ref = useRef(null);

  useEffect(() => {
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();
    if (!data || data.length === 0) return;

    const width = ref.current.parentElement.clientWidth;
    const margin = { top: 16, right: 16, bottom: 30, left: 40 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    svg.attr('viewBox', `0 0 ${width} ${height}`);
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scalePoint().domain(data.map((d) => String(d[xKey]))).range([0, innerW]).padding(0.3);
    const allValues = series.flatMap((s) => data.map((d) => d[s.key])).filter((v) => v !== null && !isNaN(v));
    const y = d3.scaleLinear().domain([0, d3.max(allValues) || 1]).nice().range([innerH, 0]);

    g.append('g').attr('transform', `translate(0,${innerH})`).call(d3.axisBottom(x)).selectAll('text').attr('fill', '#cfd6df').style('font-size', '11px');
    g.append('g').call(d3.axisLeft(y).ticks(5)).selectAll('text').attr('fill', '#8a96a3');
    g.selectAll('.domain, .tick line').attr('stroke', '#2c3744');

    series.forEach((s) => {
      const line = d3
        .line()
        .defined((d) => d[s.key] !== null && !isNaN(d[s.key]))
        .x((d) => x(String(d[xKey])))
        .y((d) => y(d[s.key]))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', s.color)
        .attr('stroke-width', 2)
        .attr('d', line);

      g.selectAll(`.dot-${s.key}`)
        .data(data.filter((d) => d[s.key] !== null && !isNaN(d[s.key])))
        .join('circle')
        .attr('class', `dot-${s.key}`)
        .attr('cx', (d) => x(String(d[xKey])))
        .attr('cy', (d) => y(d[s.key]))
        .attr('r', 3.5)
        .attr('fill', s.color)
        .on('mousemove', (e, d) => showTip(`<strong>${d[xKey]}</strong><br/>${s.label}: ${Number(d[s.key]).toFixed(2)}`, e))
        .on('mouseleave', hideTip);
    });

    const legend = svg.append('g').attr('transform', `translate(${margin.left + 8},${margin.top - 4})`);
    series.forEach((s, i) => {
      const lg = legend.append('g').attr('transform', `translate(${i * 110},0)`);
      lg.append('rect').attr('width', 10).attr('height', 10).attr('fill', s.color).attr('rx', 2);
      lg.append('text').attr('x', 14).attr('y', 9).attr('fill', '#cfd6df').style('font-size', '11px').text(s.label);
    });
  }, [data, xKey, series, height]);

  return (
    <div className="chart">
      <svg ref={ref} />
    </div>
  );
}
