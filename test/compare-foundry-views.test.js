import assert from 'node:assert/strict';
import test from 'node:test';
import {comparison} from '../scripts/compare-foundry-views.js';

test('native diagram comparisons link the generated HTML as well as SVG', () => {
  for (const bpmn of [false, true]) {
    const html = comparison({label: 'Order process', native: 'diagram.svg', bpmn}, 'slate', 'slate');
    assert.match(html, /<a href="foundry\/diagram\.svg">Open native output<\/a>/u);
    assert.match(html, /<a href="tesserae\.svg">Open Tesserae SVG<\/a><a href="tesserae\.html">Open Tesserae HTML<\/a>/u);
    assert.match(html, /<img src="foundry\/diagram\.svg" alt="Foundry Order process">/u);
    assert.match(html, /<img src="tesserae\.svg" alt="Tesserae Order process">/u);
    assert.equal(html.includes('<a href="foundry/diagram.bpmn">BPMN file</a>'), bpmn);
    assert.doesNotMatch(html, /<nav class="theme-links"/u);
  }
});

test('dashboard comparisons keep their selected HTML preview and theme navigation', () => {
  for (const defaultTheme of ['slate', 'foundry']) {
    for (const selectedTheme of ['slate', 'foundry']) {
      const html = comparison({label: 'Orders dashboard', native: 'dashboard.html'}, selectedTheme, defaultTheme);
      const file = selectedTheme === 'slate' ? 'tesserae.html' : 'tesserae-foundry.html';
      assert.ok(html.includes(`<a href="${file}">Open Tesserae view</a>`));
      assert.ok(html.includes(`<iframe src="${file}" title="Tesserae Orders dashboard" sandbox></iframe>`));
      assert.match(html, /<iframe src="foundry\/dashboard\.html" title="Foundry Orders dashboard" sandbox><\/iframe>/u);
      assert.ok(html.includes(`<a href="${selectedTheme === defaultTheme ? 'index.html' : 'alternate-theme.html'}" aria-current="page">${selectedTheme === 'slate' ? 'Tesserae dark' : 'Foundry palette'}</a>`));
      assert.doesNotMatch(html, /Open Tesserae HTML|Open Tesserae SVG/u);
    }
  }
});
