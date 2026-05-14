import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { showTip, hideTip } from './tooltip';

export default function BarChart({ data, xKey = '_id', yKey = 'count', color = '#4f8cff', horizontal = false, valueLabel = 'Count', height = 280 }) {
  const ref = useRef(null);

  useEffect(() => {
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();
    if (!data || data.length === 0) return;

    const width = ref.current.parentElement.clientWidth;
    const margin = horizontal
      ? { top: 10, right: 20, bottom: 25, left: 130 }
      : { top: 10, right: 16, bottom: 60, left: 40 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    svg.attr('viewBox', `0 0 ${width} ${height}`);
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    if (horizontal) {
      const y = d3.scaleBand().domain(data.map((d) => String(d[xKey]))).range([0, innerH]).padding(0.2);
      const x = d3.scaleLinear().domain([0, d3.max(data, (d) => d[yKey]) || 1]).nice().range([0, innerW]);

      g.append('g').call(d3.axisLeft(y).tickSize(0)).selectAll('text').attr('fill', '#cfd6df').style('font-size', '11px');
      g.append('g').attr('transform', `translate(0,${innerH})`).call(d3.axisBottom(x).ticks(5)).selectAll('text').attr('fill', '#8a96a3');
      g.selectAll('.domain, .tick line').attr('stroke', '#2c3744');

      g.selectAll('rect')
        .data(data)
        .join('rect')
        .attr('y', (d) => y(String(d[xKey])))
        .attr('x', 0)
        .attr('height', y.bandwidth())
        .attr('width', (d) => x(d[yKey]))
        .attr('fill', color)
        .attr('rx', 3)
        .on('mousemove', (e, d) => showTip(`<strong>${d[xKey]}</strong><br/>${valueLabel}: ${Number(d[yKey]).toFixed(2)}`, e))
        .on('mouseleave', hideTip);
    } else {
      const x = d3.scaleBand().domain(data.map((d) => String(d[xKey]))).range([0, innerW]).padding(0.2);
      const y = d3.scaleLinear().domain([0, d3.max(data, (d) => d[yKey]) || 1]).nice().range([innerH, 0]);

      g.append('g')
        .attr('transform', `translate(0,${innerH})`)
        .call(d3.axisBottom(x))
        .selectAll('text')
        .attr('transform', 'rotate(-35)')
        .style('text-anchor', 'end')
        .attr('fill', '#cfd6df')
        .style('font-size', '11px');
      g.append('g').call(d3.axisLeft(y).ticks(5)).selectAll('text').attr('fill', '#8a96a3');
      g.selectAll('.domain, .tick line').attr('stroke', '#2c3744');

      g.selectAll('rect')
        .data(data)
        .join('rect')
        .attr('x', (d) => x(String(d[xKey])))
        .attr('y', (d) => y(d[yKey]))
        .attr('width', x.bandwidth())
        .attr('height', (d) => innerH - y(d[yKey]))
        .attr('fill', color)
        .attr('rx', 3)
        .on('mousemove', (e, d) => showTip(`<strong>${d[xKey]}</strong><br/>${valueLabel}: ${Number(d[yKey]).toFixed(2)}`, e))
        .on('mouseleave', hideTip);
    }
  }, [data, xKey, yKey, color, horizontal, valueLabel, height]);

  return (
    <div className="chart">
      <svg ref={ref} />
    </div>
  );
}
