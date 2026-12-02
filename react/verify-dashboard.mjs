import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {isAbsolute} from 'node:path';
import {renderPage} from '../html/index.js';
import {createDashboard, createPresentationComponents} from './dashboard.js';

const [flag, manifest, ...rest] = process.argv.slice(2);
if (flag !== undefined && (flag !== '--deps-manifest' || !manifest || !isAbsolute(manifest) || rest.length)) {
  throw new TypeError('Usage: node react/verify-dashboard.mjs [--deps-manifest /absolute/path/to/trusted/package.json]');
}
const require = createRequire(manifest ?? import.meta.url);
if (manifest) JSON.parse(readFileSync(manifest, 'utf8'));
const versions = ['react', 'react-dom'].map(name => require(`${name}/package.json`).version);
assert.equal(versions[0], versions[1], 'Use matching React and ReactDOM versions');
assert.ok((manifest ? ['19.3.0', '19.3.1'] : ['19.3.1']).includes(versions[0]), 'Use the pinned React and ReactDOM pair');

const {createElement: h} = require('react');
const {renderToString} = require('react-dom/server');
const {Dashboard, Metric, Status, Progress, Table} = manifest
  ? createPresentationComponents(h)
  : await import('tesserae/react');
const render = (model, props) => renderToString(h(Dashboard, {model, ...props}));
const load = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const fixture = load('../examples/dashboard.json');
const foundry = load('../test/fixtures/foundry/dashboard-producer-export.json');
const table = fixture.components.find(component => component.type === 'table');

function project(markup) {
  const normalized = markup.replaceAll('<!-- -->', '').replaceAll('colSpan=', 'colspan=');
  const main = normalized.match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
  assert.ok(main, 'requires one dashboard main landmark');
  assert.equal((normalized.match(/<main\b/g) || []).length, 1);
  return main[1].replace(/>\s+</g, '><');
}

for (const model of [fixture, foundry, load('../test/fixtures/foundry/dashboard-empty-table.json')]) {
  const snapshot = JSON.stringify(model);
  const output = render(model);
  assert.equal(render(model), output, 'same model yields the same SSR bytes');
  assert.equal(project(output), project(renderPage(model)), 'matches the static dashboard content and source order');
  assert.equal(JSON.stringify(model), snapshot, 'does not change the model');
}

const html = render(fixture);
assert.equal(renderToString(h(createDashboard(h), {model: fixture})), html);
assert.match(html, /<main\b[^>]+data-theme="slate"[^>]+data-mode="auto"[^>]+data-density="comfortable"/);
assert.match(html, /<h2>Escalations awaiting handoff<\/h2><p class="ts-value">0<\/p>/);
assert.match(html, /<h2>Previous shift queue depth<\/h2><p class="ts-value">Unknown<\/p>/);
assert.match(html, /<label>Checks completed<progress max="5" value="3">3 \/ 5<\/progress><\/label>/);
assert.match(html, /role="region" tabindex="0" aria-label="Help-centre request queue"/);
assert.match(html, /<caption>Help-centre request queue<\/caption>/);
assert.match(html, /<th scope="col">Request<\/th>/);
assert.ok(html.indexOf('SYN-41') < html.indexOf('SYN-42'));

const foundryHtml = render(foundry);
assert.match(foundryHtml, /A &lt;script&gt; &amp; only text/);
assert.doesNotMatch(foundryHtml, /<script\b/);
const position = ['<caption>Records<', '<h2>Ratio<', '<h2>Count<'].map(mark => foundryHtml.indexOf(mark));
assert.ok(position[0] >= 0 && position[0] < position[1] && position[1] < position[2]);
assert.match(foundryHtml, /<h2>Ratio<\/h2><p class="ts-value">0\.375<\/p>/);
assert.match(foundryHtml, /<h2>Count<\/h2><p class="ts-value">0<\/p>/);

const rowFixture = {...fixture, components: [{...table, rowHeaders: true}]};
assert.match(render(rowFixture), /<th scope="row">SYN-41<\/th>/);
assert.equal(project(render(rowFixture)), project(renderPage(rowFixture)));

const rtlEmpty = {
  ...fixture, lang: 'ar', dir: 'rtl', theme: 'sand', mode: 'dark', density: 'compact',
  components: [{...table, description: 'Queue & review', rows: []}],
};
delete rtlEmpty.category;
delete rtlEmpty.footer;
const rtl = render(rtlEmpty);
assert.match(rtl, /<main\b[^>]+lang="ar"[^>]+dir="rtl"[^>]+data-theme="sand"[^>]+data-mode="dark"[^>]+data-density="compact"/);
assert.match(rtl, /<td colSpan="3" lang="en" dir="ltr">No records<\/td>/i);
assert.equal(project(rtl), project(renderPage(rtlEmpty)));

const literal = {...fixture, title: '<draft> & notes'};
assert.match(render(literal), /<h1>&lt;draft&gt; &amp; notes<\/h1>/);
const embedded = render(literal, {as: 'section'});
assert.match(embedded, /^<section\b[^>]*aria-label="&lt;draft&gt; &amp; notes"/);
assert.doesNotMatch(embedded, /<main\b/);
assert.equal(render(literal, {as: 'section', headingLevel: 1}), embedded);
for (const headingLevel of [2, 3, 4]) {
  const nested = render(literal, {as: 'section', headingLevel});
  const cardLevel = headingLevel + 1;
  assert.match(nested, new RegExp(`<h${headingLevel} class="ts-page-heading">&lt;draft&gt; &amp; notes</h${headingLevel}>`));
  const cardHeadings = nested.matchAll(new RegExp(`<h${cardLevel} class="ts-card-heading">([^<]+)</h${cardLevel}>`, 'g'));
  assert.deepEqual([...cardHeadings].map(([, title]) => title), [
    'Requests recorded in this handoff', 'Escalations awaiting handoff', 'Previous shift queue depth',
    'Handoff state', 'Update verification checklist',
  ]);
  assert.match(nested, /<caption>Help-centre request queue<\/caption>/);
}
for (const headingLevel of [0, 5, 2.5, '2', null]) {
  assert.throws(() => render(fixture, {headingLevel}), {code: 'ERR_TESSERAE_VALIDATION', path: '$.headingLevel'});
}
assert.throws(() => render(fixture, {as: 'script'}), {code: 'ERR_TESSERAE_VALIDATION', path: '$.as'});
assert.throws(() => render({...fixture, kind: 'report'}), {code: 'ERR_TESSERAE_VALIDATION', path: '$.kind'});
assert.throws(() => render({...fixture, version: 'unrecognised'}), {code: 'ERR_TESSERAE_VALIDATION', path: '$.version'});
assert.throws(() => render({...fixture, components: [{type: 'section', title: 'Unsupported', paragraphs: []}]}),
  {code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].type'});
assert.throws(() => render({...fixture, components: [{...table, rows: [['wrong width']]}]}),
  {code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].rows[0]'});
assert.throws(() => render({...fixture, components: [{type: 'metric', title: 'Unmeasured', state: 'unknown', value: 0}]}),
  {code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].value'});

const unknown = {type: 'metric', title: 'Counts pending', state: 'unknown'};
const renderCard = (Card, component) => renderToString(h(Card, {component, lang: 'ar'}));
assert.match(renderCard(Metric, unknown), /class="ts-value" lang="en" dir="ltr">Unknown<\/p>/);
const inheritingMetric = renderToString(h(Metric, {component: unknown}));
for (const level of [1, 2, 3, 4, 5, 6]) {
  const markup = renderToString(h(Metric, {component: unknown, headingLevel: level}));
  assert.match(markup, new RegExp(`<h${level}>Counts pending</h${level}>`));
}
for (const headingLevel of [0, 7, 2.5, '3', null]) {
  assert.throws(() => renderToString(h(Metric, {component: unknown, headingLevel})),
    {code: 'ERR_TESSERAE_VALIDATION', path: '$.headingLevel'});
}
assert.match(inheritingMetric, /<h2>Counts pending<\/h2>/);

assert.match(inheritingMetric, /^<section class="ts-card ts-metric">/);
assert.match(inheritingMetric, /class="ts-value" lang="en" dir="ltr">Unknown<\/p>/);
assert.match(renderCard(Status, {type: 'status', title: 'Next', label: 'Needs review'}),
  /class="ts-status" data-tone="neutral">Needs review<\/p>/);
assert.match(renderCard(Progress, {type: 'progress', title: 'Next', label: 'Checks', value: 0, max: 4}),
  /<label>Checks<progress max="4" value="0">0 \/ 4<\/progress><\/label>/);
assert.match(renderCard(Table, {...table, rows: []}), /<td colSpan="3" lang="en" dir="ltr">No records<\/td>/i);
assert.throws(() => renderCard(Table, unknown), {code: 'ERR_TESSERAE_VALIDATION', path: '$.type'});
assert.throws(() => renderToString(h(Metric, {component: unknown, lang: 'bad tag'})),
  {code: 'ERR_TESSERAE_VALIDATION', path: '$.lang'});

if (!manifest) {
  await verifyHydration();
}
console.log(`PASS: Node ${process.version}, React/ReactDOM ${versions[0]}: dashboard SSR and native semantics${manifest ? '' : ', hydration and model replacement'}.`);

async function verifyHydration() {
  const {withHydratedPage} = await import('./verify-hydration.mjs');
  await withHydratedPage(h(Dashboard, {model: fixture}), async ({container, page, heading, update}) => {
    await update(h(Dashboard, {model: rtlEmpty}));
    assert.equal(container.firstElementChild, page);
    assert.equal(page.lang, 'ar');
    assert.equal(page.dir, 'rtl');
    assert.equal(page.dataset.theme, 'sand');
    assert.equal(page.dataset.mode, 'dark');
    assert.equal(page.dataset.density, 'compact');
    assert.equal(container.querySelector('.ts-value'), null);
    assert.equal(container.querySelector('tbody').textContent, 'No records');
    assert.equal(container.querySelector('tbody td').colSpan, 3);

    await update(h(Dashboard, {model: foundry}));
    assert.equal(page.hasAttribute('dir'), false);
    assert.equal(heading.textContent, foundry.title);
    assert.deepEqual([...container.querySelectorAll('tbody td')].map(cell => cell.textContent),
      ['1.25', 'A <script> & only text', '0', 'Empty']);
    assert.deepEqual([...container.querySelectorAll('.ts-value')].map(value => value.textContent), ['0.375', '0']);
    assert.equal(container.querySelector('script'), null);
  });

  const embedded = {model: foundry, as: 'section'};
  await withHydratedPage(h(Dashboard, {...embedded, headingLevel: 2}), async ({page, heading, update}) => {
    const table = page.querySelector('table');
    assert.equal(heading.tagName, 'H2');
    await update(h(Dashboard, {...embedded, headingLevel: 3}));
    assert.equal(page.querySelector('h3.ts-page-heading').textContent, foundry.title);
    assert.deepEqual([...page.querySelectorAll('h4.ts-card-heading')].map(node => node.textContent), ['Ratio', 'Count']);
    assert.equal(page.querySelector('table'), table);
    await update(h(Dashboard, embedded));
    assert.equal(page.querySelector('h1').textContent, foundry.title);
    assert.equal(page.querySelector('.ts-page-heading, .ts-card-heading'), null);
  });
}
