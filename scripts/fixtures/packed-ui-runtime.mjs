import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const resolve = path => new URL(`./node_modules/tesserae/${path}`, import.meta.url).href;
const rowNames = document => [...document.querySelectorAll('tbody th[scope=row]')].map(node => node.textContent);
const currentPage = document => document.querySelector('nav[aria-label="Supply pages"] [aria-current=page]').textContent;

function verifyView(document) {
  assert.equal(document.querySelector('input[type=search]').value, '');
  assert.deepEqual(rowNames(document), ['Cutting mats', 'Old runner']);
  assert.equal(document.querySelector('.ts-data-table-count').textContent, '2 rows shown');
  assert.equal(currentPage(document), '1');
  assert.ok(document.querySelector('nav button[aria-label="Page 3"]'));
  const runner = document.querySelector('input[aria-label="Select Old runner"]');
  assert.equal(runner.checked, true);
  assert.equal(runner.disabled, true);
  const meter = document.querySelector('meter[aria-label="Storage used"]');
  assert.equal(meter.value, 60);
  assert.equal(meter.max, 100);
}

async function verifyClient(mount) {
  const dom = new JSDOM('<!doctype html><div id="root" class="ts-scope"></div>');
  const {window} = dom;
  const {document} = window;
  Object.assign(globalThis, {window, document, Node: window.Node, Element: window.Element});
  try {
    const {interact, dispose} = await mount(document.getElementById('root'));
    try {
      verifyView(document);
      await verifyCollectionReplay(window, interact);
    } finally {
      await dispose();
    }
  } finally {
    window.close();
  }
}

async function verifyCollectionReplay(window, interact) {
  const {document} = window;
  const checkbox = name => document.querySelector(`input[aria-label="Select ${name}"]`);
  const header = document.querySelector('thead input[type=checkbox]');
  const click = label => interact(() => {
    const button = [...document.querySelectorAll('button')].find(node => node.textContent === label);
    assert.ok(button, label);
    button.click();
  });

  let download;
  window.URL.createObjectURL = blob => {
    const bytes = new Promise((resolve, reject) => {
      const reader = new window.FileReader();
      reader.onload = () => resolve(Buffer.from(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
    download = {bytes};
    return 'blob:packed-ui-fixture';
  };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () { download.filename = this.download; };
  async function verifyCsv(...rows) {
    download = undefined;
    await click('Download selected eligible rows on this page');
    assert.equal(download?.filename, 'selected-supplies.csv');
    assert.deepEqual(await download.bytes, Buffer.from(['"Item","In stock"', ...rows, ''].join('\r\n')));
  }

  await verifyCsv();
  await interact(() => header.click());
  assert.equal(checkbox('Cutting mats').checked, true);
  assert.equal(header.checked, true);
  await verifyCsv('"Cutting mats","6"');

  await click('Next');
  assert.equal(currentPage(document), '2');
  assert.deepEqual(rowNames(document), ['Bench pads', 'Safety cones']);
  await verifyCsv();
  await interact(() => checkbox('Bench pads').click());
  await verifyCsv('"Bench pads","2"');

  await interact(() => {
    const field = document.querySelector('input[type=search]');
    const {set} = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');
    set.call(field, 'floor protection');
    field.dispatchEvent(new window.Event('input', {bubbles: true}));
  });
  assert.equal(currentPage(document), '1');
  assert.equal(document.querySelector('input[type=search]').value, 'floor protection');
  assert.deepEqual(rowNames(document), ['Cutting mats', 'Old runner']);
  assert.equal(document.querySelector('.ts-data-table-count').textContent, '2 rows shown');
  assert.equal(checkbox('Cutting mats').checked, true);
  assert.equal(document.querySelector('nav button[aria-label="Page 3"]'), null);

  await click('Next');
  assert.equal(currentPage(document), '2');
  await click('In stock');
  assert.equal(currentPage(document), '1');
  assert.equal(document.querySelector('[aria-sort]').getAttribute('aria-sort'), 'ascending');
  assert.deepEqual(rowNames(document), ['Old runner', 'Bench pads']);
  assert.equal(checkbox('Old runner').checked, true);
  assert.equal(checkbox('Old runner').disabled, true);
  await verifyCsv('"Bench pads","2"');

  await click('Next');
  assert.deepEqual(rowNames(document), ['Safety cones', 'Cutting mats']);
  assert.equal(header.indeterminate, true);
  await verifyCsv('"Cutting mats","6"');
  await interact(() => header.click());
  await verifyCsv('"Safety cones","4"', '"Cutting mats","6"');
  await interact(() => header.click());
  await verifyCsv();
  await click('Previous');
  assert.equal(checkbox('Bench pads').checked, true);
  assert.equal(checkbox('Old runner').checked, true);
  await verifyCsv('"Bench pads","2"');
}

if (process.argv.includes('--browser')) {
  assert.equal(import.meta.resolve('tesserae/solid/ui'), resolve('solid/ui-client.js'));
  await verifyClient(async root => {
    const {render} = await import('solid-js/web');
    const {solidView} = await import('./consumer.mjs');
    return {interact: action => action(), dispose: render(solidView, root)};
  });
} else {
  assert.equal(import.meta.resolve('tesserae/react/ui'), resolve('react/ui.js'));
  assert.equal(import.meta.resolve('tesserae/solid/ui'), resolve('solid/ui-server.js'));
  const css = import.meta.resolve('tesserae/framework.css');
  assert.equal(css, resolve('common/framework.css'));
  const stylesheet = readFileSync(new URL(css), 'utf8');
  for (const selector of ['.ts-data-table', '.ts-pagination', '.ts-gauge-dial']) {
    assert.ok(stylesheet.includes(selector), selector);
  }
  const {act, createElement} = await import('react');
  const {renderToString: renderReact} = await import('react-dom/server');
  const {renderToString: renderSolid} = await import('solid-js/web');
  const {reactView, solidView} = await import('./consumer.mjs');
  for (const html of [renderReact(createElement(reactView)), renderSolid(solidView)]) {
    const dom = new JSDOM(html);
    try {
      verifyView(dom.window.document);
    } finally {
      dom.window.close();
    }
  }
  await verifyClient(async root => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const {createRoot} = await import('react-dom/client');
    const app = createRoot(root);
    await act(async () => app.render(createElement(reactView)));
    return {interact: action => act(async () => action()), dispose: () => act(async () => app.unmount())};
  });
}
