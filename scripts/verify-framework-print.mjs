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
      await page.evaluate(() => document.fonts.ready);
      const path = join(output, `${adapter}-${name}.pdf`);
      await page.pdf({path, preferCSSPageSize: true, printBackground: true});
      const info = execFileSync('pdfinfo', [path], {encoding: 'utf8'});
      const text = execFileSync('pdftotext', ['-layout', path, '-'], {encoding: 'utf8'});
      const pages = text.split('\f').filter(part => part.trim());
      assert.match(info, /^Page size:\s.*\(A4\)$/mu);
      assert.equal(Number(info.match(/^Pages:\s+(\d+)/mu)?.[1]), pages.length);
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
} finally {
  await browser.close();
}
