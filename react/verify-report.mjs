import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {createElement as h} from 'react';
import {renderToString} from 'react-dom/server';
import {renderPage} from 'tesserae';
import {Callout, GroupedTable, Metadata, Recommendations, Report, Section} from 'tesserae/react';
import {withHydratedPage} from './verify-hydration.mjs';

const load = name => JSON.parse(readFileSync(new URL(`../examples/${name}.json`, import.meta.url), 'utf8'));
const report = load('report');
const rtl = load('rtl-report');
const snapshotA = load('remediation-snapshot-a');
const snapshotB = load('remediation-snapshot-b');
const reportElement = (model, as, headingLevel) => h(Report, {model, as, headingLevel});
const render = model => renderToString(reportElement(model));
const byType = (model, type) => model.components.find(component => component.type === type);

function reportContent(markup) {
  const page = markup.match(/<main\b[^>]*>[\s\S]*?<\/main>/);
  assert.ok(page, 'requires a main landmark');
  const main = JSDOM.fragment(page[0].replaceAll('<!-- -->', '')).firstElementChild;
  for (const node of [...main.querySelector('.ts-grid').childNodes]) {
    // Static HTML inserts line breaks between cards. Content inside cards is retained.
    if (node.nodeType === 3 && node.textContent === '\n') node.remove();
  }
  return main.innerHTML;
}

for (const model of [report, rtl, snapshotA, snapshotB]) {
  const snapshot = JSON.stringify(model);
  const html = render(model);
  assert.equal(render(model), html, 'same model yields the same SSR bytes');
  assert.equal(reportContent(html), reportContent(renderPage(model)), 'report content and source order match static HTML');
  assert.equal(JSON.stringify(model), snapshot, 'does not change the model');
}

const rtlHtml = render(rtl);
assert.match(rtlHtml, /^<main class="ts-page ts-report" lang="ar" dir="rtl"/);
assert.match(rtlHtml, /<strong lang="en" dir="ltr">Rationale:<\/strong>/);
assert.match(rtlHtml, /<dt lang="en" dir="ltr">Owner<\/dt>/);
assert.match(rtlHtml, /<dt lang="en" dir="ltr">Status<\/dt>/);
assert.match(rtlHtml, /<td colspan="2" lang="en" dir="ltr">No records<\/td>/i);

const embedded = renderToString(reportElement(report, 'section'));
assert.match(embedded, /^<section class="ts-page ts-report"[^>]*aria-label="Fictional help-centre support handoff report"/);
assert.doesNotMatch(embedded, /<main\b/);
assert.equal(renderToString(reportElement(report, 'section', 1)), embedded);
const nested = JSDOM.fragment(renderToString(reportElement(report, 'section', 4))).firstElementChild;
assert.equal(nested.querySelector('h4.ts-page-heading').textContent, report.title);
assert.deepEqual([...nested.querySelectorAll('.ts-grid > .ts-card > h5.ts-card-heading')].map(node => node.textContent),
  report.components.filter(component => component.type !== 'table').map(component => component.title));
assert.deepEqual([...nested.querySelectorAll('.ts-recommendations h6.ts-item-heading')].map(node => node.textContent),
  byType(report, 'recommendations').items.map(item => item.title));
assert.equal(nested.querySelector('.ts-table-group table caption').textContent, 'Completed checks');
assert.equal(nested.querySelectorAll('table caption').length, 3);
assert.equal(nested.querySelector('table h5, table h6'), null);
assert.throws(() => renderToString(reportElement(report, 'section', 5)),
  {code: 'ERR_TESSERAE_VALIDATION', path: '$.headingLevel'});

const cards = [
  [Section, 'section', /<h2>01 \/ Summary<\/h2><p>Two help-centre requests/],
  [Callout, 'callout', /<aside class="ts-card ts-callout ts-wide" lang="ar"><h2>Handoff decision<\/h2>/],
  [Metadata, 'metadata', /<dl class="ts-metadata"><div><dt>Prepared by<\/dt><dd>Support lead<\/dd>/],
  [GroupedTable, 'grouped-table', /<caption>Completed checks<\/caption>[\s\S]*<th scope="row">CHECK-01<\/th>/],
  [Recommendations, 'recommendations', /<ol class="ts-recommendations"><li><h3>Confirm the revised opening hours<\/h3>/],
];
for (const [Card, type, expected] of cards) {
  assert.match(renderToString(h(Card, {component: byType(report, type), lang: 'ar'})), expected);
}

const literal = '<svg onload="example"> & \'quoted\'';
const escaped = renderToString(h(Callout, {component: {type: 'callout', title: literal, text: literal}}));
const callout = JSDOM.fragment(escaped).firstElementChild;
assert.equal(callout.querySelector('h2').textContent, literal);
assert.equal(callout.querySelector('p').textContent, literal);
assert.equal(callout.querySelector('svg'), null);

const empties = [
  [Metadata, {...byType(report, 'metadata'), entries: []}, 'No metadata'],
  [GroupedTable, {...byType(report, 'grouped-table'), groups: []}, 'No groups'],
  [Recommendations, {...byType(report, 'recommendations'), items: []}, 'No recommendations supplied'],
];
for (const [Card, component, message] of empties) {
  const node = JSDOM.fragment(renderToString(h(Card, {component}))).firstElementChild;
  const fallback = node.lastElementChild;
  assert.equal(fallback.textContent, message);
  assert.equal(fallback.getAttribute('lang'), 'en');
  assert.equal(fallback.getAttribute('dir'), 'ltr');
}

assert.throws(() => render({...report, kind: undefined}), {code: 'ERR_TESSERAE_VALIDATION', path: '$.kind'});
assert.throws(() => render({...report, kind: 'dashboard'}), {code: 'ERR_TESSERAE_VALIDATION', path: '$.kind'});
assert.throws(() => render({...report, components: [{type: 'callout', title: 'Review', text: false}]}),
  {code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].text'});
assert.throws(() => renderToString(h(Metadata, {component: byType(report, 'section')})),
  {code: 'ERR_TESSERAE_VALIDATION', path: '$.type'});
const grouped = byType(report, 'grouped-table');
const rows = Array.from({length: 100}, () => ['DEMO', 'Observation', 'Next']);
const oversizedGroups = [{title: 'First', rows}, {title: 'Second', rows: [...rows, rows[0]]}];
assert.throws(() => render({...report, components: [{...grouped, groups: oversizedGroups}]}),
  {name: 'RangeError', code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].groups'});
const oversizedItems = Array.from({length: 13}, () => ({title: 'Review', action: 'a'.repeat(8000)}));
assert.throws(() => render({...report, components: [{type: 'recommendations', title: 'Review', items: oversizedItems}]}),
  {name: 'RangeError', code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0]'});

await withHydratedPage(reportElement(report), async ({container, page, heading, update}) => {
  await update(reportElement(rtl));
  assert.equal(container.firstElementChild, page);
  assert.equal(heading.textContent, rtl.title);
  assert.equal(page.lang, 'ar');
  assert.equal(page.dir, 'rtl');
  assert.equal(container.querySelector('.ts-table-group tbody').textContent, 'No records');
  assert.equal(container.querySelector('.ts-recommendations dt').getAttribute('lang'), 'en');

  const metricValues = () => [...container.querySelectorAll('.ts-value')].map(value => value.textContent);
  await update(reportElement(snapshotA));
  assert.equal(heading.textContent, snapshotA.title);
  assert.equal(page.lang, 'en');
  assert.equal(page.hasAttribute('dir'), false);
  assert.deepEqual(metricValues(), ['0', 'Unknown']);

  await update(reportElement(snapshotB));
  assert.deepEqual(metricValues(), ['1', '0']);
  const cells = root => [...root.querySelectorAll('table tbody :is(th, td)')].map(cell => cell.textContent);
  const actual = cells(container);
  const expected = JSDOM.fragment(reportContent(renderPage(snapshotB)));
  assert.deepEqual(actual, cells(expected));
  assert.deepEqual(actual, ['Platform', '1', 'Review scheduled', 'Service Reliability', '0', 'No pending verification']);
});

await withHydratedPage(reportElement(report, 'section', 2), async ({page, heading, update}) => {
  const group = page.querySelector('.ts-table-group');
  const caption = group.querySelector('caption');
  assert.equal(heading.tagName, 'H2');
  await update(reportElement(report, 'section', 4));
  assert.equal(page.querySelector('h4.ts-page-heading').textContent, report.title);
  assert.equal(group.querySelector('h5.ts-card-heading').textContent, byType(report, 'grouped-table').title);
  assert.equal(group.querySelector('caption'), caption);
  assert.equal(page.querySelector('h6.ts-item-heading').textContent, 'Confirm the revised opening hours');
  await update(reportElement(report, 'section'));
  assert.equal(page.querySelector('h1').textContent, report.title);
  assert.equal(page.querySelector('.ts-page-heading, .ts-card-heading, .ts-item-heading'), null);
  assert.equal(page.querySelector('.ts-recommendations h3').textContent, 'Confirm the revised opening hours');
});

console.log(`PASS: Node ${process.version}: React report SSR, native semantics, validation, hydration and model replacement.`);
