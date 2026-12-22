import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { renderPage as rootRender } from 'tesserae';
import { renderPage } from 'tesserae/html';
import { themes, modes, densities, layouts, directions } from 'tesserae/common/options';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('shared vocabulary has no renderer or environment dependencies', () => {
  for (const values of [themes, modes, densities, layouts, directions]) assert.ok(Object.isFrozen(values));
  assert.doesNotMatch(read('common/options.js'), /\bimport\s|\brequire\(|\bprocess\.|\bdocument\.|\bwindow\./);
  assert.doesNotMatch(read('themes/tokens.css'), /\.ts-card|\.ts-grid|<|https?:|url\(/);
  assert.doesNotMatch(read('html/components.css'), /#[0-9a-f]{3,8}\b/i);
});

test('HTML bundle deterministically combines shared tokens and adapter styles', () => {
  const css = `${read('themes/tokens.css')}\n${read('html/components.css')}`;
  assert.equal(read('html/tesserae.css'), css);
  assert.equal(rootRender, renderPage);
  for (const name of ['dashboard', 'report', 'rtl-report']) {
    const model = JSON.parse(read(`examples/${name}.json`));
    for (const theme of themes) {
      const html = renderPage({...model, theme});
      assert.ok(html.includes(`<style>${css}</style>`));
      assert.equal(read(`examples/generated/${name}-${theme}.html`), html);
    }
  }
});

test('page header and directly owned footer can wrap unbroken model text in both bundles', () => {
  // Source and output contract; viewport geometry is verified separately in a browser.
  assert.match(read('html/components.css'), /\.ts-header,\.ts-page > footer\{overflow-wrap:anywhere\}/u);
  assert.match(read('common/framework.css'), /:where\(\.ts-page, \.ts-scope\) \.ts-header,:where\(\.ts-page, \.ts-scope\)\.ts-page > footer\{overflow-wrap:anywhere\}/u);
  const copy = {title: 'LongTitleIdentifier'.repeat(4), subtitle: 'LongSubtitleIdentifier'.repeat(4),
    category: 'LongCategoryIdentifier'.repeat(4), footer: 'LongFooterIdentifier'.repeat(4)};
  for (const version of ['tesserae/v1', 'tesserae/view/v1']) for (const kind of ['report', 'dashboard']) {
    const html = renderPage({version, kind, ...copy, components: []});
    assert.match(html, /\.ts-header,\.ts-page > footer\{overflow-wrap:anywhere\}/u);
    assert.ok(html.includes(`<header class="ts-header"><p class="ts-eyebrow">${copy.category}</p><h1>${copy.title}</h1><p>${copy.subtitle}</p></header>`));
    assert.ok(html.includes(`<footer>${copy.footer}</footer></main>`));
  }
});

test('CSS-only example loads an existing local bundle without scripts', () => {
  const html = read('html/example.html');
  assert.match(html, /href="\.\/tesserae\.css"/);
  assert.doesNotMatch(html, /<script|https?:\/\//);
  assert.equal((html.match(/<main\b/g) || []).length, 1);
  assert.match(html, /Synthetic demonstration/);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /Fictional trail-sign handoff/);
  assert.match(html, /10 September 2026/);
  assert.match(html, /<h2>South loop repairs awaiting verification<\/h2>\s*<p class="ts-value">0<\/p>/);
  assert.match(html, /<h2>North loop repairs awaiting verification<\/h2>\s*<p class="ts-value">Unknown<\/p>/);
  assert.match(html, /<caption>Trail-sign queue<\/caption>/);
  assert.equal((html.match(/<th scope="col">/g) || []).length, 3);
  assert.match(html, /<th scope="row">South loop<\/th>\s*<td>0<\/td>/);
  assert.match(html, /<th scope="row">North loop<\/th>\s*<td>Unknown<\/td>/);
  assert.match(html, /Record the north loop count before closing the handoff/);
});

test('package export targets exist without loading framework peers', () => {
  const pkg = JSON.parse(read('package.json'));
  for (const [name, target] of Object.entries(pkg.exports)) {
    const paths = typeof target === 'string' ? [target] : Object.values(target);
    for (const path of paths) {
      assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), `${name} resolves to ${path}`);
    }
  }
  assert.deepEqual(Object.keys(pkg.exports['./react']), ['types', 'default']);
  assert.deepEqual(Object.keys(pkg.exports['./solid']), ['types', 'browser', 'default']);
  for (const peer of ['react', 'solid-js']) assert.equal(pkg.peerDependenciesMeta[peer].optional, true);
});

test('Jekyll proof stays unexported with explicit integration and manual QA limits', async () => {
  assert.match(read('jekyll/README.md'), /not exported or installable/);
  assert.match(read('jekyll/README.md'), /not verification of the full GitHub Pages plugin stack or actual blog/);
  assert.match(read('jekyll/README.md'), /assistive-technology QA remain pending/);
  await assert.rejects(import('tesserae/jekyll'), {code:'ERR_PACKAGE_PATH_NOT_EXPORTED'});
});
