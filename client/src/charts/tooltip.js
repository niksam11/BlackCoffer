import * as d3 from 'd3';

let tip;

export function getTooltip() {
  if (!tip) {
    tip = d3.select('body').append('div').attr('class', 'tooltip');
  }
  return tip;
}

export function showTip(html, event) {
  getTooltip()
    .html(html)
    .style('left', event.pageX + 12 + 'px')
    .style('top', event.pageY - 28 + 'px')
    .style('opacity', 1);
}

export function hideTip() {
  getTooltip().style('opacity', 0);
}
