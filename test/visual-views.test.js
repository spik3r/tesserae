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

test('print includes the exact values of an untouched chart disclosure', () => {
  const chart = {type: 'bar', title: 'Print evidence', categories: ['Ceramics quality sample'],
    series: [{label: 'Quality', values: [12.3456789]}]};
  const html = renderPage(view([chart], {kind: 'report'}));
  assert.match(html, /@media print\{\.ts-view-chart>details::details-content\{content-visibility:visible!important;display:block!important\}\}/u);
  // Screen remains a native, closed disclosure; print uses CSS only.
  assert.match(html, /<details><summary[^>]*>View values<\/summary>/u);
  assert.doesNotMatch(html, /<details[^>]*\sopen(?:\s|=|>)/u);
  assert.match(html, /<th scope="row">Ceramics quality sample<\/th><td>12\.3456789<\/td>/u);
  assert.match(html, /class="ts-view-plot"/u);
  assert.match(html, /class="ts-view-legend"/u);
  const legacy = renderPage({version: 'tesserae/v1', kind: 'report', title: 'Legacy', components: []});
  assert.doesNotMatch(legacy, /details::details-content/u);
});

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

test('diagram SVG titles and descriptions use unique escaped references', () => {
  const collision = {...element, title: 'Process & <return>', scene: {...element.scene,
    alt: 'Borrow <book> & return',
    elements: [...element.scene.elements, {tag: 'g', attrs: {id: 'a11y-title'}},
      {tag: 'g', attrs: {id: 'a11y-description'}}],
  }};
  const html = renderPage(view([collision, element]));
  assert.match(html, /role="img" aria-labelledby="ts-vector-0-a11y-title-1" aria-describedby="ts-vector-0-a11y-description-1"/u);
  assert.match(html, /<title id="ts-vector-0-a11y-title-1">Process &amp; &lt;return&gt;<\/title><desc id="ts-vector-0-a11y-description-1">Borrow &lt;book&gt; &amp; return<\/desc>/u);
  assert.match(html, /role="img" aria-labelledby="ts-vector-1-a11y-title" aria-describedby="ts-vector-1-a11y-description"/u);
  for (const id of ['ts-vector-0-a11y-title-1', 'ts-vector-0-a11y-description-1',
    'ts-vector-1-a11y-title', 'ts-vector-1-a11y-description']) {
    assert.equal((html.match(new RegExp(`id="${id}"`, 'gu')) ?? []).length, 1);
  }
});

test('diagram actual-size controls are native, isolated, labelled and print-safe', () => {
  const wide = {...element, title: 'Wide & detailed', scene: {...element.scene, viewBox: '0 0 1892.5 796'}};
  const html = renderPage(view([wide, element], {lang: 'ar', dir: 'rtl'}));
  for (const [index, width, title] of [[0, '1892.5', 'Wide &amp; detailed'], [1, '600', 'Process']]) {
    const id = `ts-diagram-size-${index}`;
    assert.ok(html.includes(`<input type="checkbox" class="ts-view-diagram-size" id="${id}" aria-labelledby="${id}-label ${id}-title" aria-controls="${id}-viewport">`));
    assert.ok(html.includes(`id="${id}-label" for="${id}" lang="en" dir="ltr">Show actual size (scroll to inspect)</label>`));
    assert.ok(html.includes(`<span hidden id="${id}-title">${title}</span>`));
    assert.ok(html.includes(`id="${id}-viewport" class="ts-view-scroll" style="--ts-view-width:${width}px" role="region" tabindex="0"`));
  }
  assert.equal((html.match(/<svg class="ts-view-diagram /g) ?? []).length, 2);
  assert.ok(html.includes(diagramDrawing(wide).svg));
  assert.doesNotMatch(html, /<script\b|<input[^>]*\schecked(?:\s|=|>)/u);
  assert.match(html, /\.ts-view-diagram\{display:block;width:100%;min-width:0;height:auto\}/u);
  assert.match(html, /@media screen\{\s*:is\(\.ts-view-diagram-size,\.ts-view-chart-size\):checked~\.ts-view-scroll\{max-height:75vh\}/u);
  assert.match(html, /:is\(\.ts-view-diagram-size,\.ts-view-chart-size\):checked~\.ts-view-scroll>:is\(\.ts-view-diagram,\.ts-view-plot\)\{width:var\(--ts-view-width\);max-width:none\}/u);
  assert.match(html, /@media print\{[^\n]*\.ts-view-diagram-size,\.ts-view-diagram-size-label,\.ts-view-chart-size,\.ts-view-chart-size-label\{display:none\}/u);
  assert.throws(() => renderPage(view([{...wide, scene: {...wide.scene, viewBox: '0 0 1;display:none 796'}}])), /Invalid diagram geometry/);
  assert.doesNotMatch(renderPage(view([bar])), /<input type="checkbox" class="ts-view-diagram-size"/u);
});

test('bar and line actual-size controls share the native view and use computed plot widths', () => {
  const close = {type: 'line', title: 'Close & large', categories: ['A','B','C'],
    series: [{label: 'Count', values: [99999999999, 99999999999.0001, 99999999999.0002]}]};
  const html = renderPage(view([bar, element, close], {lang:'ar',dir:'rtl'}));
  for (const [index,title] of [[0,'Totals &lt;review&gt;'],[2,'Close &amp; large']]) {
    const id = `ts-chart-size-${index}`;
    assert.ok(html.includes(`<input type="checkbox" class="ts-view-chart-size" id="${id}" aria-labelledby="${id}-label ${id}-title" aria-controls="${id}-viewport">`));
    assert.ok(html.includes(`id="${id}-label" for="${id}" lang="en" dir="ltr">Show actual size (scroll to inspect)</label>`));
    assert.ok(html.includes(`<span hidden id="${id}-title">${title}</span>`));
    const width = svgWidth(html, id);
    assert.ok(html.includes(`id="${id}-viewport" class="ts-view-scroll" style="--ts-view-width:${width}px" role="region" tabindex="0" aria-labelledby="ts-chart-title-${index} ts-chart-plot-${index}"`));
  }
  function svgWidth(markup, id) {
    const start = markup.indexOf(`id="${id}-viewport"`);
    return Number(/<svg class="ts-view-plot" viewBox="0 0 (\d+) 266"/u.exec(markup.slice(start))[1]);
  }
  assert.equal(svgWidth(html,'ts-chart-size-0'),640);
  assert.ok(svgWidth(html,'ts-chart-size-2')>640, 'actual size must include the expanded tick gutter');
  assert.equal((html.match(/<svg class="ts-view-plot"/g) ?? []).length,2);
  assert.equal((html.match(/<svg class="ts-view-diagram /g) ?? []).length,1);
  assert.equal((html.match(/<details><summary/g) ?? []).length,2);
  assert.match(html, /<th scope="row">&lt;script&gt;<\/th><td>-3<\/td><td>2<\/td>/u);
  assert.match(html, /<th scope="row">A<\/th><td>99999999999<\/td>/u);
  assert.match(html, /<th scope="row">B<\/th><td>99999999999\.0001<\/td>/u);
  assert.doesNotMatch(html, /<script\b|<input[^>]*\schecked(?:\s|=|>)/u);
  assert.ok(html.includes(diagramDrawing(element,'$.components[1]',1).svg));
  assert.doesNotMatch(renderPage({version:'tesserae/v1',title:'Legacy',components:[]}), /ts-view-chart-size/u);
});

test('diagram markers resolve uniquely within the same drawing', () => {
  const [definition, connector, label] = element.scene.elements;
  const marked = {...connector, attrs: {...connector.attrs, 'marker-start': 'url(#arrow)'}};
  const withDrawing = elements => ({...element, scene: {...element.scene, elements}});
  // CSS and attributes share one marker, which may be declared after both uses.
  const reused = withDrawing([marked, connector, label, definition]);
  const {svg} = diagramDrawing(reused);
  assert.equal((svg.match(/id="ts-vector-0-arrow"/g) ?? []).length, 1);
  assert.equal((svg.match(/url\(#ts-vector-0-arrow\)/g) ?? []).length, 2);
  assert.match(renderPage(view([reused, reused])), /id="ts-vector-1-arrow"/);

  const missingStyle = withDrawing([connector]);
  const missingAttribute = {...element, scene: {...element.scene, styles: [], elements: [marked]}};
  const wrongKind = withDrawing([connector, {tag: 'g', attrs: {id: 'arrow'}}]);
  for (const invalid of [missingStyle, missingAttribute, wrongKind]) {
    assert.throws(() => diagramDrawing(invalid), /Expected a local diagram marker target/);
  }
  assert.throws(() => renderPage(view([missingStyle, reused])), /Expected a local diagram marker target/);
  assert.throws(() => diagramDrawing(withDrawing([definition, connector, definition])), /Duplicate diagram ID/);
});

test('diagram geometry keeps valid coordinate lists and rejects malformed separators or pairs', () => {
  const [definition, connector, label] = element.scene.elements;
  const drawing = (scene = {}) => ({...element, scene: {...element.scene, ...scene}});
  const withMarkerViewport = viewBox => drawing({
    elements: [{...definition, children: definition.children.map(marker =>
      ({...marker, attrs: {...marker.attrs, viewBox}}))}, connector, label],
  });
  const withPoints = attrs => drawing({elements: [...element.scene.elements, {tag: 'polyline', attrs}]});

  for (const model of [
    drawing({viewBox: '0,,0 600 300'}),
    drawing({viewBox: '0\u00a00 600 300'}),
    withMarkerViewport('0, ,0 10 10'),
    withPoints({points: '0,0 10,10 20'}),
    withPoints({points: '0,,0 10,10'}),
    withPoints({points: '0,0 10,10', 'stroke-dasharray': '3,,5'}),
  ]) {
    assert.throws(() => diagramDrawing(model), /Invalid diagram geometry/);
    assert.throws(() => renderPage(view([model])), /Invalid diagram geometry/);
  }

  assert.match(diagramDrawing(drawing({viewBox: ' 0 , 0, 600 300 '})).svg, /viewBox=" 0 , 0, 600 300 "/);
  assert.match(diagramDrawing(withMarkerViewport('0,0,10,10')).svg, /viewBox="0,0,10,10"/);
  const {svg} = diagramDrawing(withPoints({points: '0,0 -10.5,10 20,-.5', 'stroke-dasharray': '1,2,3'}));
  assert.match(svg, /points="0,0 -10\.5,10 20,-\.5"/);
  assert.match(svg, /stroke-dasharray="1,2,3"/); // Dash lists need not contain point pairs.
});

test('diagram marker dimensions reject negative extents without rejecting zero or signed origins', () => {
  const [definition, connector, label] = element.scene.elements;
  const withMarker = attrs => ({...element, scene: {...element.scene, elements: [
    {...definition, children: definition.children.map(marker => ({...marker, attrs: {id: 'arrow', ...attrs}}))},
    connector, label,
  ]}});
  for (const attrs of [
    {markerWidth: '-1'},
    {markerHeight: '-.5'},
    {viewBox: '-2 -3 -1 10'},
    {viewBox: '-2 -3 10 -1'},
    {markerWidth: '-0.' + '0'.repeat(324) + '1'}, // Must not round to accepted negative zero.
  ]) {
    const model = withMarker(attrs);
    assert.throws(() => diagramDrawing(model), /Expected nonnegative diagram marker dimensions/);
    assert.throws(() => renderPage(view([model])), /Expected nonnegative diagram marker dimensions/);
  }
  const legalMarkers = [
    {},
    {markerWidth: '0', markerHeight: '-0.0'},
    {viewBox: '-2 -3 0 10'},
    {viewBox: '-2 -3 10 -0'},
    {viewBox: '-2 -3 .5 0.25', markerWidth: '.5', markerHeight: '0.25', refX: '-1', refY: '-2'},
  ];
  for (const attrs of legalMarkers) {
    const model = withMarker(attrs);
    const {svg} = diagramDrawing(model);
    assert.ok(svg.includes('<marker id="ts-vector-0-arrow"'));
    for (const [name, value] of Object.entries(attrs)) assert.ok(svg.includes(` ${name}="${value}"`));
    assert.ok(renderPage(view([model])).includes(svg));
  }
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
  const ticks = [...html.matchAll(/<text x="(\d+)" y="[^"]+" direction="ltr" text-anchor="end">([^<]+)<\/text>/g)];
  assert.deepEqual(ticks.map(tick => tick[2]), ['1000000', '1000000.5', '1000001', '1000001.5', '1000002']);
  assert.ok(ticks.every(tick => Number(tick[1]) >= tick[2].length * 12));
});

test('chart category shortening preserves graphemes and marks English controls', () => {
  const chart = {type: 'bar', title: 'التقرير', categories: ['January 👩‍🚀xyz'],
    series: [{label: 'العدد', values: [2]}]};
  const html = renderPage(view([chart], {lang: 'ar', dir: 'rtl'}));
  assert.match(html, /text-anchor="middle">January 👩‍🚀…<\/text>/);
  assert.match(html, /<th scope="row">January 👩‍🚀xyz<\/th>/);
  assert.match(html, /<summary id="ts-chart-values-0" lang="en" dir="ltr">View values<\/summary>/);
  assert.match(html, /<caption>التقرير <span lang="en" dir="ltr">values<\/span><\/caption>/);
  assert.match(html, /<th scope="col" lang="en" dir="ltr">Category<\/th>/);
});

test('close decimal chart points stay evenly spaced and RTL ticks anchor left', () => {
  const chart = {type: 'line', title: 'التقرير', categories: ['أ', 'ب', 'ج', 'د'],
    series: [{label: 'العدد', values: [99999999999, 99999999999.0001, 99999999999.0002, 99999999999.0003]}]};
  const html = renderPage(view([chart], {lang: 'ar', dir: 'rtl'}));
  const ys = [...html.matchAll(/<circle[^>]+cy="([^"]+)"/g)].map(match => Number(match[1]));
  const steps = ys.slice(1).map((y, index) => ys[index] - y);
  assert.ok(steps.every(step => Math.abs(step - steps[0]) < .000001), String(ys));
  assert.match(html, /direction="ltr" text-anchor="end">99999999999\.0001<\/text>/);
  assert.match(html, /role="region" tabindex="0" aria-labelledby="ts-chart-title-0 ts-chart-plot-0"/);
  assert.match(html, /role="img" aria-labelledby="ts-chart-title-0 ts-chart-kind-0"/);
  assert.match(html, /aria-labelledby="ts-chart-title-0 ts-chart-values-0"/);
});

test('micro-scale ticks keep half-step decimal precision at large magnitudes', () => {
  const chart = {type: 'line', title: 'Close decimals', categories: ['A', 'B', 'C'],
    series: [{label: 'Count', values: [9999999999, 9999999999.00001, 9999999999.00002]}]};
  const html = renderPage(view([chart]));
  const ticks = [...html.matchAll(/text-anchor="end">([^<]+)<\/text>/g)].map(match => match[1]);
  assert.deepEqual(ticks, ['9999999999', '9999999999.000005', '9999999999.00001', '9999999999.000015', '9999999999.00002']);
});

test('wide categories shorten whole graphemes to fit their chart slots', () => {
  const categories = [...'ABCDEFG'].map(letter => letter + '👩‍🚀'.repeat(9) + ' OK');
  const chart = {type: 'line', title: 'Wide categories', categories,
    series: [{label: 'Count', values: [1, 2, 3, 4, 5, 6, 7]}]};
  const html = renderPage(view([chart]));
  const labels = [...html.matchAll(/text-anchor="middle">([^<]*)<\/text>/g)].map(match => match[1]);
  assert.deepEqual(labels, [...'ABCDEFG'].map(letter => letter + '…'));
  assert.match(html, new RegExp(categories[0]));
});

test('colliding prefixes use unique literal suffixes and keep exact category rows', () => {
  const categories = Array.from({length: 7}, (_, i) => `2026-12-0${i + 1}`);
  const chart = {type: 'bar', title: 'Dated totals', categories,
    series: [{label: 'Count', values: [-7, -3, 0, 1, 2, 3, 4]}]};
  const html = renderPage(view([chart, {...chart, type: 'line'}]));
  const labels = [...html.matchAll(/text-anchor="middle">([^<]*)<\/text>/g)].map(match => match[1]);
  const suffixes = categories.map(category => '…' + category.slice(-3));
  assert.deepEqual(labels, [...suffixes, ...suffixes]);
  assert.match(html, /role="img" aria-label="Dated totals bar chart" aria-describedby="ts-chart-axis-note-0"/);
  assert.match(html, /id="ts-chart-axis-note-0">To distinguish otherwise identical labels, some labels show category endings\. View values lists full categories\.<\/p>/);
  assert.match(html, /aria-describedby="ts-chart-axis-note-1"/);
  assert.doesNotMatch(html, /<th scope="col">Position<\/th>/);
  categories.forEach((category, i) => assert.ok(html.includes(`<th scope="row">${category}</th><td>${chart.series[0].values[i]}</td>`)));
  const rtl = renderPage(view([chart], {lang:'ar',dir:'rtl'}));
  assert.deepEqual([...rtl.matchAll(/direction="ltr" text-anchor="middle">([^<]*)<\/text>/g)].map(match => match[1]),suffixes);
  assert.match(rtl, /id="ts-chart-axis-note-0" lang="en" dir="ltr">To distinguish/);
  const mixed = renderPage(view([{...chart,categories:[...categories.slice(0,2),'Wed','Thu','Fri','Sat','Sun']}], {lang:'ar',dir:'rtl'}));
  assert.deepEqual([...mixed.matchAll(/direction="ltr" text-anchor="middle">([^<]*)<\/text>/g)].map(match => match[1]),suffixes.slice(0,2));
  assert.deepEqual([...mixed.matchAll(/y="254" text-anchor="middle">([^<]*)<\/text>/g)].map(match => match[1]),['Wed','Thu','Fri','Sat','Sun']);
});

test('suffix collision with a full literal, repeated or blank categories uses exact positions', () => {
  const sets = [
    ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '…-01'],
    ['common-prefix-one-tail', 'common-prefix-two-tail', 'common-prefix-one-tail', 'Mon', 'Tue', 'Wed', 'Thu'],
    ['same', 'same', 'same', 'same', 'same', 'same', 'same'],
    ['', ' ', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    Array.from({length: 7}, (_, i) => `تقرير طويل للغاية رقم ${i+1} 👩‍🚀`),
  ];
  for (const categories of sets) {
    const chart = {type: 'line', title: 'Ambiguous labels', categories,
      series: [{label: 'Count', values: [1, 2, 3, 4, 5, 6, 7]}]};
    const html = renderPage(view([chart], {lang: 'ar', dir: 'rtl'}));
    const labels = [...html.matchAll(/direction="ltr" text-anchor="middle">([^<]*)<\/text>/g)].map(match => match[1]);
    assert.deepEqual(labels, ['1','2','3','4','5','6','7']);
    assert.match(html, /aria-describedby="ts-chart-axis-note-0"/);
    assert.match(html, /id="ts-chart-axis-note-0" lang="en" dir="ltr">Axis numbers match the Position column in View values\.<\/p>/);
    assert.match(html, /<th scope="col" lang="en" dir="ltr">Position<\/th>/);
    categories.forEach((category, i) => assert.ok(html.includes(`<th scope="row">${category}</th><td>${i+1}</td><td>${i+1}</td>`)));
  }
});

test('skipped categories still constrain suffix uniqueness, ordinals use true input positions', () => {
  const categories = Array.from({length: 60}, (_, i) => `shared-prefix-unique-${String(i+1).padStart(2,'0')}`);
  // Tick positions 1 and 10 have a unique ending among ticks but not among
  // all rows. The 2nd row is skipped and ends identically to the first.
  categories[1] = 'another-prefix-unique-01';
  const chart = {type: 'line', title: 'Sixty entries', categories,
    series: [{label: 'Count', values: categories.map((_, i) => i - 30)}]};
  const html = renderPage(view([chart]));
  const labels = [...html.matchAll(/direction="ltr" text-anchor="middle">([^<]*)<\/text>/g)].map(match => match[1]);
  assert.deepEqual(labels, ['1','10','19','28','37','46','55']);
  assert.match(html, /<th scope="col">Position<\/th>/);
  categories.forEach((category, i) => assert.ok(html.includes(`<th scope="row">${category}</th><td>${i+1}</td><td>${i-30}</td>`)));
});

test('unique shortened labels retain the existing axis and data layout', () => {
  const categories = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf'];
  const chart = {type:'bar', title:'Ordinary labels', categories,
    series:[{label:'Count',values:[1,2,3,4,5,6,7]}]};
  const html = renderPage(view([chart]));
  assert.doesNotMatch(html, /ts-chart-axis-note-|<th scope="col">Position<\/th>/);
  assert.deepEqual([...html.matchAll(/text-anchor="middle">([^<]*)<\/text>/g)].map(match => match[1]),
    ['Alp…', 'Bra…', 'Cha…', 'Del…', 'Echo', 'Fox…', 'Golf']);
});

test('multi-series line legend samples share plot strokes and keep native labels', () => {
  const series = [
    {label: 'InvoiceSubmissionReconciliationStatusForTheCustomerSupportQueue', values: [1, 2, 3]},
    {label: 'Delivery <review>', values: [3, 2, 1]},
    {label: 'Backlog & follow-up', values: [0, -2, 1]},
    {label: 'Cancelled', values: [4, 3, 2]},
  ];
  const chart = {type: 'line', title: 'Daily work', categories: ['A', 'B', 'C'], series};
  const html = renderPage(view([chart], {theme:'foundry',mode:'dark',lang:'ar',dir:'rtl'}));
  const legend = /<ul class="ts-view-legend">(.*?)<\/ul>/u.exec(html)[1];
  const labels = ['InvoiceSubmissionReconciliationStatusForTheCustomerSupportQueue', 'Delivery &lt;review&gt;', 'Backlog &amp; follow-up', 'Cancelled'];
  assert.equal(legend, labels.map((label, i) =>
    `<li><svg class="ts-view-legend-sample" viewBox="0 0 44 12" aria-hidden="true" focusable="false"><polyline class="ts-view-series-${i}" points="1.5,6 42.5,6"/></svg>${label}</li>`).join(''));
  assert.match(html, /\.ts-view-legend-sample\{display:block;flex:none;width:2\.75rem;height:\.85rem\}/u);
  assert.match(html, /\.ts-view-legend span\{flex:none;width:\.85rem;height:\.85rem;/u);
  const stroke = /:is\(\.ts-view-plot,\.ts-view-legend-sample\) polyline\{stroke:var\(--series-color\);stroke-width:2\.5;fill:none\}/u;
  assert.match(html,stroke);
  for (const [index, pattern] of [[1,'6 4'],[2,'3 3'],[3,'9 3 2 3']]) {
    assert.ok(html.includes(`:is(.ts-view-plot,.ts-view-legend-sample) polyline.ts-view-series-${index}{stroke-dasharray:${pattern}}`));
  }
  assert.equal([...html.matchAll(/<svg class="ts-view-plot"/g)].length,1);
  assert.match(html, /<th scope="row">A<\/th><td>1<\/td><td>3<\/td><td>0<\/td><td>4<\/td>/u);
  assert.doesNotMatch(legend, /<button|<a\s|tabindex|<input|<script/u);

  for (const ordinary of [{...chart,type:'bar'}, {...chart,series:[series[0]]}]) {
    const output = renderPage(view([ordinary]));
    const ordinaryLegend = /<ul class="ts-view-legend">(.*?)<\/ul>/u.exec(output)[1];
    assert.equal(ordinaryLegend, labels.slice(0,ordinary.series.length).map((label,index) =>
      `<li><span class="ts-view-series-${index}" aria-hidden="true"></span>${label}</li>`).join(''));
  }
});
