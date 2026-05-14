import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { showTip, hideTip } from './tooltip';

export default function BubbleChart({ data, height = 320 }) {
  const ref = useRef(null);

  useEffect(() => {
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();
    if (!data || data.length === 0) return;

    const width = ref.current.parentElement.clientWidth;
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const pack = d3.pack().size([width - 4, height - 4]).padding(3);
    const root = d3.hierarchy({ children: data }).sum((d) => d.count || 1);
    const nodes = pack(root).leaves();

    const color = d3.scaleSequential(d3.interpolateCool).domain([0, d3.max(data, (d) => d.relevance || d.intensity || 1) || 1]);

    const node = svg
      .selectAll('g.node')
      .data(nodes)
      .join('g')
      .attr('class', 'node')
      .attr('transform', (d) => `translate(${d.x + 2},${d.y + 2})`);

    node
      .append('circle')
      .attr('r', (d) => d.r)
      .attr('fill', (d) => color(d.data.relevance || d.data.intensity || 0))
      .attr('opacity', 0.85)
      .attr('stroke', '#1a212b')
      .attr('stroke-width', 1)
      .on('mousemove', (e, d) =>
        showTip(
          `<strong>${d.data._id}</strong><br/>Count: ${d.data.count}<br/>${
            d.data.relevance != null ? 'Avg relevance: ' + Number(d.data.relevance).toFixed(2) : ''
          }`,
          e
        )
      )
      .on('mouseleave', hideTip);

    node
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.32em')
      .attr('fill', '#0f1419')
      .style('font-size', (d) => Math.min(d.r / 3, 13) + 'px')
      .style('font-weight', 600)
      .style('pointer-events', 'none')
      .text((d) => {
        const max = Math.floor(d.r / 4);
        if (max < 4) return '';
        const text = String(d.data._id);
        return text.length > max ? text.slice(0, max - 1) + '…' : text;
      });
  }, [data, height]);

  return (
    <div className="chart">
      <svg ref={ref} />
    </div>
  );
}
