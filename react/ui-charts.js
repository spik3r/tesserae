import { createElement as h, useState } from 'react';
import {
  barGeometry, chartSize, formatChartValue, gaugeReading,
  pieGeometry, selectChartPeriod, timelineGeometry,
} from '../common/ui-charts.js';

function chart(kind, label, ...content) {
  return h('figure', {className: `ts-chart ts-chart-${kind}`}, h('figcaption', null, label), ...content);
}

function empty(label) {
  return h('p', {className: 'ts-chart-empty'}, label);
}

export function Gauge({label, value, min = 0, max = 100, color, thresholds, formatValue, emptyLabel = 'No reading'}) {
  const reading = gaugeReading(value, min, max, thresholds, color);
  if (!reading) return chart('gauge', label, empty(emptyLabel));
  const display = formatChartValue(value, formatValue);
  const arc = 'M 10 64 A 54 54 0 0 1 118 64';
  return chart('gauge', label,
    h('div', {className: 'ts-gauge-dial', 'data-tone': reading.tone},
      h('svg', {viewBox: '0 0 128 72', 'aria-hidden': true},
        h('path', {className: 'ts-gauge-track', d: arc}),
        reading.percent > 0 ? h('path', {
          className: 'ts-gauge-reading', d: arc, pathLength: 100, color: reading.color, strokeDasharray: `${reading.percent} 100`,
        }) : null),
      h('strong', {'aria-hidden': true}, display),
      h('meter', {className: 'ts-chart-visually-hidden', min, max, value: reading.value,
        'aria-label': label, 'aria-valuetext': display})),
    h('div', {className: 'ts-gauge-range', 'aria-hidden': true},
      h('span', null, formatChartValue(min, formatValue)), h('span', null, formatChartValue(max, formatValue))));
}

export function BarChart({label, items, formatValue, emptyLabel = 'No values'}) {
  const bars = barGeometry(items);
  return chart('bar', label, bars.some(item => Number.isFinite(item.value))
    ? h('ul', {className: 'ts-bar-list'}, bars.map(({id, label: itemLabel, value, zero, start, width}) =>
      h('li', {key: id},
        h('span', null, itemLabel),
        h('span', {className: 'ts-bar-track', 'aria-hidden': true, style: {'--ts-bar-zero': `${zero}%`}},
          h('span', {className: 'ts-bar-fill', 'data-negative': value < 0,
            style: {insetInlineStart: `${start}%`, inlineSize: `${width}%`}})),
        h('strong', null, formatChartValue(value, formatValue)))))
    : empty(emptyLabel));
}

export function PieChart({label, items, formatValue, emptyLabel = 'No positive values'}) {
  const segments = pieGeometry(items);
  return chart('pie', label, segments.length ? h('div', {className: 'ts-pie-body'},
    h('svg', {viewBox: '0 0 120 120', 'aria-hidden': true},
      h('circle', {className: 'ts-pie-track', cx: 60, cy: 60, r: 48}),
      segments.filter(segment => segment.length > 0).map(({id, color, length, offset}) =>
        h('circle', {className: 'ts-pie-slice', key: id, 'data-color': color, cx: 60, cy: 60, r: 48,
          pathLength: 100, strokeDasharray: `${length} 100`, strokeDashoffset: -offset}))),
    h('ul', {className: 'ts-pie-legend'}, segments.map(({id, label: itemLabel, value, color}) =>
      h('li', {key: id, 'data-color': color},
        h('span', {className: 'ts-pie-swatch', 'aria-hidden': true}),
        h('span', null, itemLabel), h('strong', null, formatChartValue(value, formatValue)))))
  ) : empty(emptyLabel));
}

function timelineSeries(series, name) {
  return h('g', {className: `ts-timeline-${name}`},
    h('path', {d: series.path, vectorEffect: 'non-scaling-stroke'}),
    series.dots.map(({x, y}) => h('path', {key: x, d: `M${x},${y}h0`, strokeLinecap: 'round',
      vectorEffect: 'non-scaling-stroke'})));
}

function timelinePlot(graph, formatValue) {
  return h('div', {className: 'ts-timeline-grid', 'aria-hidden': true},
    h('div', {className: 'ts-timeline-ticks'}, graph.ticks.map(({value, percent, label}) =>
      h('span', {key: percent, style: {insetBlockStart: `${percent}%`}}, formatValue == null ? label : formatChartValue(value, formatValue)))),
    h('div', {className: 'ts-timeline-plot'},
      graph.ticks.map(({percent}) => h('div', {key: percent, className: 'ts-timeline-gridline', style: {insetBlockStart: `${percent}%`}})),
      h('svg', {viewBox: `0 0 ${chartSize.width} ${chartSize.height}`, preserveAspectRatio: 'none'},
        graph.current.areaPath ? h('path', {className: 'ts-timeline-fill', d: graph.current.areaPath}) : null,
        timelineSeries(graph.current, 'current'),
        graph.hasPrevious ? timelineSeries(graph.previous, 'previous') : null)),
    h('div', {className: 'ts-timeline-buckets', dir: 'ltr'}, graph.labels.map(({label, percent, maxPercent}) =>
      h('span', {key: percent, style: {insetInlineStart: `${percent}%`, '--ts-timeline-bucket-width': `${maxPercent}%`},
        'data-edge': percent === 0 ? 'start' : percent === 100 ? 'end' : undefined}, label))));
}

export function TimelineChart({
  label, periods, variant = 'line', value, defaultValue, onValueChange, formatValue, emptyLabel = 'No readings',
  periodLabel = 'Time period', currentLabel = 'Current period', previousLabel = 'Previous period',
  bucketLabel = 'Time', tableLabel = 'Show data',
}) {
  const [localValue, setLocalValue] = useState(defaultValue);
  const period = selectChartPeriod(periods, value ?? localValue);
  const graph = timelineGeometry(period?.points ?? [], variant);
  return chart('timeline', label,
    periods.length > 1 ? h('div', {className: 'ts-timeline-periods', role: 'group', 'aria-label': periodLabel},
      periods.map(({id, label: option}) => h('button', {className: 'ts-button', key: id, type: 'button',
        'aria-pressed': period.id === id, onClick() {
          if (period.id === id) return;
          if (value === undefined) setLocalValue(id);
          onValueChange?.(id);
        }}, option))) : null,
    period ? h('p', {className: 'ts-timeline-print-period'}, period.label) : null,
    graph ? h('div', {className: 'ts-timeline-content', 'data-variant': variant},
      h('ul', {className: 'ts-timeline-legend'},
        h('li', {className: 'ts-timeline-current'}, currentLabel),
        graph.hasPrevious ? h('li', {className: 'ts-timeline-previous'}, previousLabel) : null),
      timelinePlot(graph, formatValue),
      h('details', {className: 'ts-timeline-table'},
        h('summary', null, tableLabel),
        h('div', {className: 'ts-table-scroll'}, h('table', {'aria-label': period.label},
          h('thead', null, h('tr', null, h('th', {scope: 'col'}, bucketLabel), h('th', {scope: 'col'}, currentLabel),
            graph.hasPrevious ? h('th', {scope: 'col'}, previousLabel) : null)),
          h('tbody', null, period.points.map((point, index) => h('tr', {key: index},
            h('th', {scope: 'row'}, point.label), h('td', null, formatChartValue(point.current, formatValue)),
            graph.hasPrevious ? h('td', null, formatChartValue(point.previous, formatValue)) : null)))))))
    : empty(emptyLabel));
}
