import assert from 'node:assert/strict';
import test from 'node:test';
import {diagramDrawing} from '../html/diagram-view.js';
import {renderPage} from '../html/index.js';

const view = (components, extra = {}) => ({version: 'tesserae/view/v1', title: 'Example', components, ...extra});
const bar = {type: 'bar', title: 'Totals <review>', categories: ['<script>', 'Tue'],
  series: [{label: 'Count & weight', values: [-3, 0]}, {label: 'Other', values: [2, 1]}]};
const element = {type: 'diagram', title: 'Process', scene: {
  viewBox: '0 0 600 300', alt: 'Rendered process',
  styles: [{selector: '.connector', style: {'marker-end': 'url(#arrow)', stroke: '#222', fill: 'none'}}],
  elements: [
    {tag: 'defs', children: [{tag: 'marker', attrs: {id: 'arrow', viewBox: '0 0 10 10'},
      children: [{tag: 'path', attrs: {d: 'M0 0 L10 5 L0 10 Z'}}]}]},
    {tag: 'path', attrs: {class: 'connector', d: 'M0 0 L10 10'}},
    {tag: 'text', text: '<script> is a literal label'},
  ],
}};

test('chart views preserve series, values and row grouping', () => {
  const line = {...bar, type: 'line', title: 'Trend'};
  const html = renderPage(view([bar, line], {rowSizes: [2]}));
  assert.match(html, /--ts-columns:2/);
  assert.match(html, /Totals &lt;review&gt; bar chart/);
  assert.match(html, /Trend line chart/);
  assert.ok(html.includes('<polyline') && html.includes('<rect'));
  assert.match(html, /Count &amp; weight/);
  assert.match(html, /<th scope="row">&lt;script&gt;<\/th><td>-3<\/td><td>2<\/td>/);
  assert.match(html, /<th scope="row">Tue<\/th><td>0<\/td><td>1<\/td>/);
  assert.doesNotMatch(html, /<script>/);
  assert.throws(() => renderPage(view([bar], {rowSizes: [2]})), /layout position/);
  assert.throws(() => renderPage(view([{...bar, series: [{label: 'Count', values: [0]}]}])), /one finite/);
  assert.throws(() => renderPage({...view([bar]), version: 'tesserae/v1'}), /Unsupported component/);
});

test('diagram views keep labels, safe geometry and isolated local markers', () => {
  const html = renderPage(view([element, element]));
  const {svg, title} = diagramDrawing(element);
  assert.equal(title, 'Process');
  assert.ok(html.includes(svg), 'standalone drawing matches the inline SVG');
  assert.match(svg, /^<svg .*xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.match(html, /id="ts-vector-0-arrow"/);
  assert.match(html, /id="ts-vector-1-arrow"/);
  assert.match(html, /\.ts-vector-0 \.connector\{marker-end:url\(#ts-vector-0-arrow\)/);
  assert.match(html, /&lt;script&gt; is a literal label/);
  assert.doesNotMatch(html, /<script>/);
  for (const bad of [
    {tag: 'foreignObject', text: 'plain'},
    {tag: 'path', attrs: {d: 'M0 0', onload: 'doSomething'}},
    {tag: 'path', attrs: {'marker-end': 'url(https://example.com/arrow)'}},
    {tag: 'image', attrs: {href: 'https://example.com/image'}},
  ]) {
    const model = {...element, scene: {...element.scene, elements: [bad]}};
    assert.throws(() => renderPage(view([model])), /diagram/);
  }
  assert.throws(() => renderPage(view([{...element, scene: {...element.scene,
    styles: [{selector: '.connector', style: {fill: 'url(https://example.com)'}}]}}])), /diagram/);
});

test('visual tables retain all twelve columns while v1 keeps its own limit', () => {
  const columns = Array.from({length: 12}, (_, index) => `Field ${index + 1}`);
  const table = {type: 'table', title: 'All fields', columns, rows: [columns]};
  const current = view([table], {rowSizes: [1]});
  const html = renderPage(current);
  assert.match(html, /<th scope="col">Field 12<\/th>/);
  assert.match(html, /<td>Field 12<\/td>/);
  assert.throws(() => renderPage({...current, version: 'tesserae/v1'}), /bounded list/);
});

test('Foundry palette is opt-in and independent of the static view mode', () => {
  const html = renderPage(view([bar], {theme: 'foundry', mode: 'dark', density: 'compact'}));
  assert.match(html, /data-theme="foundry" data-mode="dark" data-density="compact"/);
  assert.match(renderPage(view([bar], {theme: 'foundry'})), /data-theme="foundry" data-mode="auto"/);
  assert.match(renderPage(view([bar], {theme: 'sand', mode: 'light'})), /data-theme="sand" data-mode="light"/);
  assert.match(renderPage(view([bar])), /data-theme="slate" data-mode="auto"/);
  assert.throws(() => renderPage(view([bar], {theme: 'unknown'})), /Unsupported option/);
  assert.throws(() => renderPage(view([], {version: 'tesserae/v1', theme: 'foundry'})), /Unsupported option/);
});

test('bar and line axes use rounded ticks and keep exact values in the table', () => {
  const values = [96, 130, 124, 133, 147, 102, 110];
  const labels = type => {
    const html = renderPage(view([{type, title: 'Shipments', categories: values.map(String), series: [{label: 'Shipped', values}]}]));
    assert.match(html, /<td>147<\/td>/);
    return [...html.matchAll(/text-anchor="end">(\d+)<\/text>/g)].map(match => Number(match[1]));
  };
  assert.deepEqual(labels('bar'), [0, 50, 100, 150]);
  assert.deepEqual(labels('line'), [80, 100, 120, 140, 160]);
});

test('visual table text supports the full Foundry cell budget', () => {
  const columns = Array.from({length: 12}, (_, index) => `Field ${index + 1}`);
  const rows = Array.from({length: 200}, () => columns.map(() => 'x'.repeat(120)));
  const table = {type: 'table', title: 'Full table', columns, rows};
  assert.equal((renderPage(view([table])).match(/<td>/g) ?? []).length, 2400);
  const oversized = [{...table, rows: rows.map(row => row.map(cell => cell + 'x'))}];
  assert.throws(() => renderPage(view(oversized)), /Table text exceeds bounded budget/);

  const legacy = {...table, columns: columns.slice(0, 8), rows: rows.map(row => row.slice(0, 8).map(cell => cell + 'y'.repeat(6)))};
  assert.throws(() => renderPage(view([legacy], {version: 'tesserae/v1'})), /Table text exceeds bounded budget/);
});

test('close large chart values have distinct labels and room in the gutter', () => {
  const plot = {type: 'line', title: 'Close values', categories: ['A', 'B', 'C'],
    series: [{label: 'Count', values: [1000000, 1000001, 1000002]}]};
  const html = renderPage(view([plot]));
  const ticks = [...html.matchAll(/<text x="(\d+)" y="[^"]+" text-anchor="end">([^<]+)<\/text>/g)];
  assert.deepEqual(ticks.map(tick => tick[2]), ['1000000', '1000000.5', '1000001', '1000001.5', '1000002']);
  assert.ok(ticks.every(tick => Number(tick[1]) >= tick[2].length * 12));
});

test('chart category shortening preserves graphemes and marks English controls', () => {
  const chart = {type: 'bar', title: 'التقرير', categories: ['January 👩‍🚀xyz'],
    series: [{label: 'العدد', values: [2]}]};
  const html = renderPage(view([chart], {lang: 'ar', dir: 'rtl'}));
  assert.match(html, /text-anchor="middle">January 👩‍🚀…<\/text>/);
  assert.match(html, /<th scope="row">January 👩‍🚀xyz<\/th>/);
  assert.match(html, /<summary lang="en" dir="ltr">View values<\/summary>/);
  assert.match(html, /<caption>التقرير <span lang="en" dir="ltr">values<\/span><\/caption>/);
  assert.match(html, /<th scope="col" lang="en" dir="ltr">Category<\/th>/);
});
