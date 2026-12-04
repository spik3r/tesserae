import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { createElement } from 'react';
import { renderToString as renderReact } from 'react-dom/server';
import { createComponent } from 'solid-js';
import { renderToString as renderSolid } from 'solid-js/web';
import { renderPage } from 'tesserae';
import { Report as ReactReport } from 'tesserae/react';
import { Report as SolidReport } from 'tesserae/solid';
import { TimelineChart as ReactTimeline } from 'tesserae/react/ui';
import { TimelineChart as SolidTimeline } from 'tesserae/solid/ui';

const [flag, manifest, ...extra] = process.argv.slice(2);
if (flag !== '--playwright-manifest' || !manifest || !isAbsolute(manifest) || extra.length) {
  throw new TypeError('Usage: node scripts/verify-framework-print.mjs --playwright-manifest /path/to/package.json');
}
const { chromium } = createRequire(manifest)('playwright');
const output = mkdtempSync(join(tmpdir(), 'tesserae-print-'));
console.log('PDFs:', output);

const css = readFileSync(new URL('../common/framework.css', import.meta.url), 'utf8');
function readFixture(name) {
  return JSON.parse(readFileSync(new URL(`../examples/${name}.json`, import.meta.url), 'utf8'));
}
const a = readFixture('remediation-snapshot-a');
const b = readFixture('remediation-snapshot-b');
const expectedRows = Array.from({length: 84}, (_, index) => {
  const number = index + 1;
  const id = `QA-${String(number).padStart(3, '0')}`;
  const state = number % 3;
  return [id, ['0', 'Unknown', '2'][state], ['Measured zero', 'Not measured', 'Measured count'][state]];
});
const long = {...b, components: b.components.map(component =>
  component.type === 'table' ? {...component, rows: expectedRows} : component)};
const states = {...b, title: 'Metric state print check', components: [
  {type: 'metric', title: 'Explicit absence', state: 'missing'},
  {type: 'metric', title: 'Unmeasured queue', state: 'unknown'},
  {type: 'metric', title: 'Measured empty queue', value: 0},
]};
const omitted = {...states, components: states.components.slice(1)};

function host(markup) {
  return `<!doctype html><html lang="en"><head><title>Print check</title><style>${css}
@page { size: A4; margin: 18mm; }
body { margin: 0; }
</style></head><body>${markup}</body></html>`;
}

const renderers = {
  html: renderPage,
  react: model => host(renderReact(createElement(ReactReport, {model}))),
  solid: model => host(renderSolid(() => createComponent(SolidReport, {model}))),
};
const fixtures = {a, b, long, states, omitted};
const headers = ['Queue', 'Fixes awaiting verification', 'Status'];
const timeline = {
  label: 'Service throughput', variant: 'area', value: 'day', defaultValue: 'hour',
  bucketLabel: 'Observed bucket', tableLabel: 'Show detail data',
  currentLabel: 'Current readings', previousLabel: 'Previous readings', formatValue: value => `Q${value}`,
  periods: [
    {id:'hour', label:'Hour view', points:[{label:'Hourly bucket', current:15, previous:10}]},
    {id:'day', label:'Day view', points:[
      {label:'Morning bucket', current:55, previous:20}, {label:'Afternoon bucket', current:45, previous:32},
    ]},
    {id:'week', label:'Week view', points:[{label:'Weekly bucket', current:120, previous:55}]},
  ],
};

async function printPages(page, path) {
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({path, preferCSSPageSize: true, printBackground: true});
  const info = execFileSync('pdfinfo', [path], {encoding: 'utf8'});
  const text = execFileSync('pdftotext', ['-layout', path, '-'], {encoding: 'utf8'});
  const pages = text.split('\f').filter(part => part.trim());
  assert.match(info, /^Page size:\s.*\(A4\)$/mu);
  assert.equal(Number(info.match(/^Pages:\s+(\d+)/mu)?.[1]), pages.length);
  return {pages, text};
}

function verifyTable(pages) {
  assert.ok(pages.length > 1, 'long report must exercise continuation pages');
  for (const page of pages) {
    assert.ok(page.split('\n').some(line => headers.every(heading => line.includes(heading))),
      'every long-report page must contain the column header row');
  }
  const rows = pages.map(page => page.split('\n').map(line => line.trim())
    .filter(line => /^QA-\d{3}\b/u.test(line))
    .map(line => line.split(/\s{2,}/u)));
  assert.ok(rows.every(page => page.length));
  assert.deepEqual(rows.flat(), expectedRows, 'printed rows and values must appear exactly once in order');
  return rows.map(page => `${page[0][0]}–${page.at(-1)[0]}`);
}

function verifyStates(name, text) {
  if (name === 'states') assert.match(text, /Explicit absence\s+Missing\b/u);
  if (name === 'omitted') assert.doesNotMatch(text, /Explicit absence|\bMissing\b/u);
  if (name === 'states' || name === 'omitted') {
    assert.match(text, /Unmeasured queue\s+Unknown\b/u);
    assert.match(text, /Measured empty queue\s+0\b/u);
  }
}

const browser = await chromium.launch();
try {
  console.log('Chromium:', browser.version());
  const page = await browser.newPage();
  await page.emulateMedia({media: 'print'});
  const baseline = new Map();
  for (const [adapter, render] of Object.entries(renderers)) {
    for (const [name, fixture] of Object.entries(fixtures)) {
      await page.setContent(render(fixture));
      const path = join(output, `${adapter}-${name}.pdf`);
      const {pages, text} = await printPages(page, path);
      if (name === 'long') {
        console.log(adapter, verifyTable(pages).join(', '));
      } else {
        assert.equal(pages.length, 1, `${name} fits one A4 page`);
      }
      verifyStates(name, text);
      if (adapter === 'html') baseline.set(name, text);
      else assert.equal(text, baseline.get(name), `${adapter} ${name} print layout matches HTML`);
    }
  }

  const timelineRenderers = {
    react: props => renderReact(createElement(ReactTimeline, props)),
    solid: props => renderSolid(() => createComponent(SolidTimeline, props)),
  };
  const single = {...timeline, periods: [{...timeline.periods[1], label:'Stand-alone day'}]};
  const empty = {...timeline, periods: [{...timeline.periods[1], label:'Quiet day', points:[]}]};
  for (const [adapter, render] of Object.entries(timelineRenderers)) {
    for (const [name, props, caption, open, hasPlot] of [
      ['closed', timeline, 'Day view', false, true],
      ['open', timeline, 'Day view', true, true],
      ['single', single, 'Stand-alone day', false, true],
      ['empty-period', empty, 'Quiet day', false, false],
      ['no-periods', {...timeline, periods: []}, null, false, false],
    ]) {
      await page.emulateMedia({media:'screen'});
      await page.setContent(host(`<main class="ts-scope">${render(props)}</main>`));
      const periodCaption = page.locator('.ts-timeline-print-period');
      const picker = page.locator('.ts-timeline-periods');
      const disclosure = page.locator('.ts-timeline-table > summary');
      assert.equal(await periodCaption.isVisible(), false);
      assert.equal(await picker.isVisible(), props.periods.length > 1);
      assert.equal(await disclosure.isVisible(), hasPlot);
      if (open) await disclosure.click();

      await page.emulateMedia({media:'print'});
      assert.equal(await periodCaption.isVisible(), caption !== null);
      assert.equal(await picker.isVisible(), false);
      assert.equal(await disclosure.isVisible(), false);
      assert.equal(await page.locator('.ts-timeline-plot > svg').isVisible(), hasPlot);
      assert.equal(await page.locator('.ts-timeline-table table').isVisible(), open);
      const {pages} = await printPages(page, join(output, `${adapter}-timeline-${name}.pdf`));
      assert.equal(pages.length, 1, `${adapter} timeline ${name} fits one A4 page`);
      const text = pages[0].replace(/\s+/gu, ' ').trim();
      assert.match(text, /Service throughput/u);
      assert.doesNotMatch(text, /Hour view|Week view|Show detail data/u);
      if (caption) assert.equal(text.split(caption).length - 1, 1);
      else assert.doesNotMatch(text, /Day view|Stand-alone day|Quiet day/u);
      if (hasPlot) assert.match(text, /Current readings Previous readings/u);
      else assert.match(text, /No readings/u);
      if (open) {
        assert.match(text, /Observed bucket.*Morning bucket Q55 Q20.*Afternoon bucket Q45 Q32/u);
      } else {
        assert.doesNotMatch(text, /Observed bucket|Q20|Q32|Q45/u);
      }
    }
    console.log(`${adapter} timeline prints the selected period and includes the data table only when open`);
  }
} finally {
  await browser.close();
}
