import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { showTip, hideTip } from './tooltip';

const PALETTE = ['#4f8cff', '#ff7a59', '#3fb950', '#d29922', '#a371f7', '#ff6b9d', '#56d4dd', '#f0883e', '#7ce38b', '#b392f0'];

export default function DonutChart({ data, xKey = '_id', yKey = 'count', height = 280 }) {
  const ref = useRef(null);

  useEffect(() => {
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();
    if (!data || data.length === 0) return;

    const width = ref.current.parentElement.clientWidth;
    const radius = Math.min(width, height) / 2 - 10;
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g').attr('transform', `translate(${width / 2 - 80},${height / 2})`);
    const color = d3.scaleOrdinal().domain(data.map((d) => d[xKey])).range(PALETTE);

    const pie = d3.pie().value((d) => d[yKey]).sort(null);
    const arc = d3.arc().innerRadius(radius * 0.55).outerRadius(radius);

    g.selectAll('path')
      .data(pie(data))
      .join('path')
      .attr('d', arc)
      .attr('fill', (d) => color(d.data[xKey]))
      .attr('stroke', '#1a212b')
      .attr('stroke-width', 2)
      .on('mousemove', (e, d) => showTip(`<strong>${d.data[xKey]}</strong><br/>Count: ${d.data[yKey]}`, e))
      .on('mouseleave', hideTip);

    const total = d3.sum(data, (d) => d[yKey]);
    g.append('text').attr('text-anchor', 'middle').attr('y', -5).attr('fill', '#8a96a3').style('font-size', '11px').text('Total');
    g.append('text').attr('text-anchor', 'middle').attr('y', 16).attr('fill', '#e6edf3').style('font-size', '20px').style('font-weight', 600).text(total);

    const legend = svg.append('g').attr('transform', `translate(${width - 150},20)`);
    data.slice(0, 10).forEach((d, i) => {
      const row = legend.append('g').attr('transform', `translate(0,${i * 18})`);
      row.append('rect').attr('width', 10).attr('height', 10).attr('fill', color(d[xKey])).attr('rx', 2);
      const label = String(d[xKey]).length > 18 ? String(d[xKey]).slice(0, 16) + '…' : d[xKey];
      row.append('text').attr('x', 16).attr('y', 9).attr('fill', '#cfd6df').style('font-size', '11px').text(label);
    });
  }, [data, xKey, yKey, height]);

  return (
    <div className="chart">
      <svg ref={ref} />
    </div>
  );
}
