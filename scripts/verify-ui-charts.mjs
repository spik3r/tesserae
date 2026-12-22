import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { act, createElement } from 'react';
import { renderToString as renderReact } from 'react-dom/server';
import * as react from 'tesserae/react/ui';
import { barGeometry, gaugeReading, pieGeometry, timelineGeometry } from '../common/ui-charts.js';
import { clientDocument, documentFor, runClientProof } from '../solid/verify-helpers.mjs';

const items = [
  {id: 'a', label: 'East', value: 9},
  {id: 'b', label: 'West', value: -3},
  {id: 'c', label: 'Central', value: 0},
];
assert.deepEqual(barGeometry(items).map(({start, width}) => [start, width]), [[25, 75], [0, 25], [25, 0]]);
assert.deepEqual(gaugeReading(140, 0, 100, [{from: 80, tone: 'danger'}, {from: 50, tone: 'warning'}]),
  {value: 100, percent: 100, tone: 'danger', color: undefined});
const thresholds = [{from: 85, color: '#ae2c3d'}, {from: 65, tone: 'warning', color: '#c57822'}];
const gaugeBase = '#277a66';
assert.equal(gaugeReading(64, 0, 100, thresholds, gaugeBase).color, gaugeBase);
assert.equal(gaugeReading(65, 0, 100, thresholds, gaugeBase).color, '#c57822');
assert.equal(gaugeReading(85, 0, 100, thresholds, gaugeBase).color, '#ae2c3d');
assert.equal(gaugeReading(100, 0, 100, [{from: 65, tone: 'warning'}], gaugeBase).color, undefined);
assert.equal(gaugeReading(0, 10, 10), null);
assert.equal(pieGeometry([{value: 0}, {value: -2}]).length, 0);
assert.deepEqual(pieGeometry([{value: Number.MAX_VALUE}, {value: Number.MAX_VALUE}]).map(({offset, length}) =>
  [offset, length]), [[0, 50], [50, 50]]);
assert.equal(timelineGeometry([]), null);
for (const [count, positions, widths] of [
  [1, [50], [100]],
  [2, [0, 100], [50, 50]],
  [3, [0, 50, 100], [25, 50, 25]],
  [4, [0, 33.333, 100], [16.667, 33.333, 33.333]],
  [8, [0, 42.857, 100], [21.429, 42.857, 28.571]],
]) {
  const labels = timelineGeometry(Array.from({length: count}, (_, index) =>
    ({label: String(index), current: index}))).labels;
  const round = value => Number(value.toFixed(3));
  assert.deepEqual(labels.map(label => round(label.percent)), positions);
  assert.deepEqual(labels.map(label => round(label.maxPercent)), widths);
}

const axisCases = [
  {values: [1000000, 1000001, 1000002], labels: ['1000002', '1000001', '1000000']},
  {values: [1, 1.000001, 1.000002], labels: ['1.000002', '1.000001', '1']},
  {values: [1, 1 + Number.EPSILON], labels: ['1.0000000000000002', '1']},
  {values: [Number.MIN_VALUE, 2 * Number.MIN_VALUE], labels: ['1e-323', '5e-324']},
  {values: [0, 5, 10], labels: ['10', '5', '0']},
  {values: [0.123456, 0.876543], labels: ['0.8765', '0.5', '0.1235']},
  {values: [-Number.MAX_VALUE, Number.MAX_VALUE],
    labels: ['1.7976931348623157e+308', '0', '-1.7976931348623157e+308']},
  {values: [3, 3], labels: ['3']},
];
const pointsFor = values => values.map((current, index) => ({label: String(index), current}));
const tickText = root => [...root.querySelectorAll('.ts-timeline-ticks span')].map(tick => tick.textContent);

for (const {values, labels} of axisCases) {
  const ticks = timelineGeometry(pointsFor(values)).ticks;
  assert.deepEqual(ticks.map(tick => tick.label), labels);
  assert.equal(new Set(ticks.map(tick => tick.value)).size, ticks.length);
  assert.deepEqual(ticks.filter(({percent}) => percent === 0 || percent === 100).map(({percent}) => percent),
    labels.length === 1 ? [] : [0, 100]);
}
// The nearest representable midpoint can be off-center. Locate its gridline
// using the same fraction as the data, rather than pretending it is exact.
const uneven = timelineGeometry(pointsFor([1, 1 + 3 * Number.EPSILON])).ticks;
assert.equal(uneven.length, 3);
assert.ok(Math.abs(uneven[1].percent - (1 - (uneven[1].value - 1) / (3 * Number.EPSILON)) * 100) < 1e-12);

const points = [
  {label: ':00', current: 0, previous: 8},
  {label: ':15', current: null, previous: 9},
  {label: ':30', current: 5, previous: 10},
  {label: ':45', current: null, previous: 6},
];
const graph = timelineGeometry(points);
assert.equal(graph.current.path, 'M0.00,180.00 M400.00,90.00');
assert.equal(graph.current.dots.length, 2);
assert.equal(graph.previous.path, 'M0.00,36.00 L200.00,18.00 L400.00,0.00 L600.00,72.00');
assert.deepEqual(timelineGeometry([{label: 'Noon', current: -8}]).current.dots, [{x: 300, y: 90}]);

const areaPoints = [
  {label: 'Mon', current: 2, previous: 6}, {label: 'Tue', current: 3, previous: 7},
  {label: 'Wed', current: null, previous: 8}, {label: 'Thu', current: 4, previous: 10},
  {label: 'Fri', current: 5, previous: 9}, {label: 'Sat', current: null, previous: 8},
];
const area = timelineGeometry(areaPoints, 'area');
assert.equal(area.current.areaPath, 'M0.00,144.00 L120.00,126.00 V180.00 H0.00 Z M360.00,108.00 L480.00,90.00 V180.00 H360.00 Z');
assert.equal(area.previous.areaPath, '');
assert.match(area.previous.path, /L600\.00,/u);
const negativeArea = timelineGeometry([{current: -2}, {current: -4}], 'area');
assert.equal(negativeArea.current.areaPath, 'M0.00,90.00 L600.00,180.00 V0.00 H0.00 Z');
assert.equal(timelineGeometry(points, 'area').current.areaPath, '');

const periods = [
  {id: 'day', label: 'Today', points: [{label: 'Noon', current: 3}]},
  {id: 'hour', label: 'This hour', points},
];
const timeline = {label: 'Throughput', periods};

if (process.argv.includes('--client')) {
  const payload = JSON.parse(readFileSync(0, 'utf8'));
  const window = clientDocument(payload);
  const root = window.document.getElementById('root');
  const original = root.firstElementChild;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {TimelineChart} = await import('tesserae/solid/ui');
  const [value, setValue] = createSignal(payload.controlled ? 'day' : undefined);
  const [currentPeriods, setPeriods] = createSignal(periods);
  const [variant, setVariant] = createSignal('line');
  let requested;
  const dispose = hydrate(() => createComponent(TimelineChart, {
    ...timeline, get periods() {return currentPeriods();}, get value() {return value();}, get variant() {return variant();},
    onValueChange: payload.controlled ? id => {requested = id;} : undefined,
  }), root);
  assert.equal(root.firstElementChild, original);
  const buttons = () => [...root.querySelectorAll('.ts-timeline-periods button')];
  const [day, hour] = buttons();
  assert.deepEqual(buttons().map(button => button.tabIndex), [0, 0]);
  hour.focus();
  assert.equal(root.querySelector('[aria-pressed=true]').textContent, 'Today');
  assert.equal(root.querySelector('.ts-timeline-print-period').textContent, 'Today');
  const refreshed = [
    {...periods[0], label: 'Updated today', points: [{label: 'Morning', current: 7}]},
    {...periods[1], label: 'Updated hour', points: [{label: 'Now', current: 22, previous: 6}]},
  ];
  setPeriods(refreshed);
  assert.ok(buttons()[0] === day && buttons()[1] === hour, 'same periods keep their buttons across refresh');
  assert.equal(window.document.activeElement, hour);
  assert.deepEqual(buttons().map(button => button.textContent), ['Updated today', 'Updated hour']);
  assert.equal(root.querySelector('[aria-pressed=true]').textContent, 'Updated today');
  assert.equal(root.querySelector('tbody th').textContent, 'Morning');
  hour.click();
  if (payload.controlled) {
    assert.equal(requested, 'hour');
    assert.equal(root.querySelector('[aria-pressed=true]').textContent, 'Updated today');
    setValue(requested);
  }
  assert.equal(root.querySelector('[aria-pressed=true]').textContent, 'Updated hour');
  assert.equal(root.querySelector('.ts-timeline-print-period').textContent, 'Updated hour');
  assert.equal(root.querySelector('table').getAttribute('aria-label'), 'Updated hour');
  assert.equal(root.querySelector('tbody th').textContent, 'Now');
  assert.deepEqual([...root.querySelectorAll('tbody td')].map(cell => cell.textContent), ['22', '6']);
  setPeriods([refreshed[0], {...refreshed[1], points: pointsFor(axisCases[0].values)}]);
  assert.deepEqual(tickText(root), axisCases[0].labels);
  assert.deepEqual([...root.querySelectorAll('.ts-timeline-gridline')].map(line => line.style.insetBlockStart),
    ['0%', '50%', '100%']);
  setPeriods(refreshed);
  setVariant('area');
  assert.equal(root.querySelector('.ts-timeline-content').dataset.variant, 'area');
  assert.equal(root.querySelector('[aria-pressed=true]').textContent, 'Updated hour');
  setPeriods(refreshed.toReversed());
  assert.ok(buttons()[0] === hour && buttons()[1] === day);
  assert.deepEqual(buttons().map(button => button.tabIndex), [0, 0]);
  setPeriods([refreshed[0]]);
  assert.equal(buttons().length, 0);
  assert.equal(root.querySelector('table').getAttribute('aria-label'), 'Updated today');
  setPeriods([]);
  assert.equal(root.querySelector('.ts-chart-empty').textContent, 'No readings');
  dispose();
  window.close();
  console.log(`Solid timeline keeps focus and updates period data in ${payload.controlled ? 'controlled' : 'uncontrolled'} mode.`);
  process.exit(0);
}

const solid = await import('tesserae/solid/ui');
const {createComponent} = await import('solid-js');
const {generateHydrationScript, renderToString: renderSolid} = await import('solid-js/web');

for (const [api, render] of [
  [react, (Component, props) => renderReact(createElement(Component, props))],
  [solid, (Component, props) => renderSolid(() => createComponent(Component, props))],
]) {
  const gauge = documentFor(render(api.Gauge, {label: 'Buffer', value: 0, formatValue: value => `${value}%`}));
  assert.equal(gauge.querySelector('meter').getAttribute('aria-valuetext'), '0%');
  assert.equal(gauge.querySelector('.ts-gauge-reading'), null);
  const coloredGauge = documentFor(render(api.Gauge, {
    label: 'Buffer', value: 65, color: gaugeBase, thresholds,
  }));
  assert.equal(coloredGauge.querySelector('.ts-gauge-reading').getAttribute('color'), '#c57822');
  assert.equal(coloredGauge.querySelector('.ts-gauge-dial').dataset.tone, 'warning');
  const bars = documentFor(render(api.BarChart, {label: 'Change', items}));
  assert.equal(bars.querySelectorAll('li').length, 3);
  assert.equal(bars.querySelector('[data-negative=true]').style.inlineSize, '25%');
  const pie = documentFor(render(api.PieChart, {label: 'Share', items}));
  assert.equal(pie.querySelectorAll('.ts-pie-slice').length, 1);
  assert.equal(pie.querySelector('.ts-pie-slice').getAttribute('pathLength'), '100');
  assert.equal(pie.querySelectorAll('li').length, 2);

  for (const {values, labels} of axisCases) {
    const axisTimeline = {label: 'Precise', periods: [{id: 'axis', label: 'Values', points: pointsFor(values)}]};
    const precise = documentFor(render(api.TimelineChart, axisTimeline));
    assert.deepEqual(tickText(precise), labels);
    assert.equal(precise.querySelectorAll('.ts-timeline-gridline').length, labels.length);
    assert.deepEqual([...precise.querySelectorAll('tbody td')].map(cell => cell.textContent), values.map(String));
    // Explicit user formatting still controls both the labels and the data.
    const custom = documentFor(render(api.TimelineChart, {...axisTimeline, formatValue: () => 'custom'}));
    assert.deepEqual(tickText(custom), labels.map(() => 'custom'));
    assert.deepEqual([...custom.querySelectorAll('tbody td')].map(cell => cell.textContent), values.map(() => 'custom'));
  }

  const chart = documentFor(render(api.TimelineChart, {...timeline, value: 'hour'}));
  assert.equal(chart.querySelector('[aria-pressed=true]').textContent, 'This hour');
  assert.equal(chart.querySelector('.ts-timeline-plot .ts-timeline-previous path').getAttribute('d'), graph.previous.path);
  assert.equal(chart.querySelectorAll('.ts-timeline-plot .ts-timeline-current path').length, 3);
  assert.equal(chart.querySelector('tbody tr:last-child td').textContent, '—');
  assert.equal(chart.querySelector('tbody tr:last-child td:last-child').textContent, '6');
  assert.equal(chart.querySelector('.ts-timeline-fill'), null);
  const labels = [...chart.querySelectorAll('.ts-timeline-buckets > span')];
  assert.deepEqual(labels.map(label => label.textContent), [':00', ':15', ':45']);
  assert.deepEqual(labels.map(label => Number.parseFloat(label.style.getPropertyValue('--ts-timeline-bucket-width')).toFixed(3)),
    ['16.667', '33.333', '33.333']);
  const areaChart = documentFor(render(api.TimelineChart, {
    ...timeline, variant: 'area', periods: [{...periods[1], points: areaPoints}],
  }));
  assert.equal(areaChart.querySelector('.ts-timeline-fill').getAttribute('d'), area.current.areaPath);
  assert.equal(areaChart.querySelector('.ts-timeline-plot svg').lastElementChild.getAttribute('class'), 'ts-timeline-previous');
  assert.equal(areaChart.querySelector('.ts-timeline-previous path').getAttribute('d'), area.previous.path);
  const currentOnly = documentFor(render(api.TimelineChart, {label: 'Throughput', periods}));
  assert.equal(currentOnly.querySelector('thead tr').children.length, 2);
  assert.equal(currentOnly.querySelector('.ts-timeline-previous'), null);
  const localDefault = documentFor(render(api.TimelineChart, {...timeline, defaultValue: 'hour'}));
  assert.equal(localDefault.querySelector('[aria-pressed=true]').textContent, 'This hour');
  assert.match(documentFor(render(api.TimelineChart, {label: 'Throughput', periods: []})).body.textContent, /No readings/u);
}

console.log('React and Solid charts render the same readings, period comparison, and missing data.');

const reactRoot = documentFor(`<div id="root">${renderReact(createElement(react.TimelineChart, timeline))}</div>`)
  .getElementById('root');
const original = reactRoot.firstElementChild;
const errors = [];
globalThis.window = reactRoot.ownerDocument.defaultView;
globalThis.document = reactRoot.ownerDocument;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const {hydrateRoot} = await import('react-dom/client');
let app;
try {
  let requested;
  await act(async () => {
    app = hydrateRoot(reactRoot, createElement(react.TimelineChart, {
      ...timeline, onValueChange: id => {requested = id;},
    }), {onRecoverableError: error => errors.push(error)});
  });
  assert.equal(reactRoot.firstElementChild, original);
  assert.equal(reactRoot.querySelector('.ts-timeline-print-period').textContent, 'Today');
  await act(async () => reactRoot.querySelectorAll('button')[1].click());
  assert.equal(requested, 'hour');
  assert.equal(reactRoot.querySelector('[aria-pressed=true]').textContent, 'This hour');
  assert.equal(reactRoot.querySelector('.ts-timeline-print-period').textContent, 'This hour');
  assert.equal(reactRoot.querySelector('table').getAttribute('aria-label'), 'This hour');
  await act(async () => app.render(createElement(react.TimelineChart, {
    ...timeline, periods: [periods[0], {...periods[1], points: pointsFor(axisCases[1].values)}],
  })));
  assert.deepEqual(tickText(reactRoot), axisCases[1].labels);
  assert.equal(reactRoot.querySelectorAll('.ts-timeline-gridline').length, 3);
  assert.deepEqual(errors, []);
} finally {
  if (app) await act(async () => app.unmount());
  globalThis.window.close();
  delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  delete globalThis.document;
  delete globalThis.window;
}
console.log('React timeline hydrates in place and updates its local period selection.');

for (const controlled of [true, false]) {
  runClientProof(import.meta.url, {
    html: renderSolid(() => createComponent(solid.TimelineChart, {...timeline, value: controlled ? 'day' : undefined})),
    bootstrap: generateHydrationScript(), controlled,
  });
}
