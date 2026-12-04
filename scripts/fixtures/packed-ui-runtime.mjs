import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const resolve = path => new URL(`./node_modules/tesserae/${path}`, import.meta.url).href;

function verifyView(document) {
  assert.equal(document.querySelector('input[type=search]').value, 'floor protection');
  assert.equal(document.querySelector('tbody th[scope=row]').textContent, 'Cutting mats');
  assert.equal(document.querySelector('.ts-data-table-count').textContent, '1 row shown');
  assert.equal(document.querySelector('nav[aria-label="Supply pages"] [aria-current=page]').textContent, '2');
  const meter = document.querySelector('meter[aria-label="Storage used"]');
  assert.equal(meter.value, 60);
  assert.equal(meter.max, 100);
}

if (process.argv.includes('--browser')) {
  assert.equal(import.meta.resolve('tesserae/solid/ui'), resolve('solid/ui-client.js'));
  const dom = new JSDOM('<!doctype html><main class="ts-scope"></main>');
  const {window} = dom;
  const {document} = window;
  Object.assign(globalThis, {window, document, Node: window.Node, Element: window.Element});
  try {
    const {render} = await import('solid-js/web');
    const {solidView} = await import('./consumer.mjs');
    const dispose = render(solidView, document.querySelector('main'));
    try {
      verifyView(document);
    } finally {
      dispose();
    }
  } finally {
    window.close();
  }
} else {
  assert.equal(import.meta.resolve('tesserae/react/ui'), resolve('react/ui.js'));
  assert.equal(import.meta.resolve('tesserae/solid/ui'), resolve('solid/ui-server.js'));
  const css = import.meta.resolve('tesserae/framework.css');
  assert.equal(css, resolve('common/framework.css'));
  const stylesheet = readFileSync(new URL(css), 'utf8');
  for (const selector of ['.ts-data-table', '.ts-pagination', '.ts-gauge-dial']) {
    assert.ok(stylesheet.includes(selector), selector);
  }
  const {renderToString: renderReact} = await import('react-dom/server');
  const {renderToString: renderSolid} = await import('solid-js/web');
  const {reactView, solidView} = await import('./consumer.mjs');
  for (const html of [renderReact(reactView()), renderSolid(solidView)]) {
    const dom = new JSDOM(html);
    try {
      verifyView(dom.window.document);
    } finally {
      dom.window.close();
    }
  }
}
