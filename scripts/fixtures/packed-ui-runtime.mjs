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

function captureDownload(window) {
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
  return {
    reset() { download = undefined; },
    read() { return download; },
  };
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

  const download = captureDownload(window);
  async function verifyCsv(...rows) {
    download.reset();
    await click('Download selected eligible rows on this page');
    assert.equal(download.read()?.filename, 'selected-supplies.csv');
    assert.deepEqual(await download.read().bytes, Buffer.from(['"Item","In stock"', ...rows, ''].join('\r\n')));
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

// The host, not the adapter, commits only the response for its latest request.
async function verifyAsyncReactCollection() {
  const dom = new JSDOM('<!doctype html><div id="root" class="ts-scope"></div>');
  const {window} = dom;
  const {document} = window;
  Object.assign(globalThis, {window, document, Node: window.Node, Element: window.Element,
    IS_REACT_ACT_ENVIRONMENT: true});
  const {act, createElement: h, useRef, useState} = await import('react');
  const {createRoot} = await import('react-dom/client');
  const {DataTable, Pagination, CollectionToolbar} = await import('tesserae/react/ui');
  const initial = {page: 1, totalPages: 3, item: 'Stored mats'};
  const requests = [];
  const download = captureDownload(window);
  const columns = [{id: 'item', label: 'Item', value: row => row.item, rowHeader: true}];

  function Host() {
    const [snapshot, setSnapshot] = useState(initial);
    const latestRequest = useRef(0);
    async function requestPage(page) {
      const id = ++latestRequest.current;
      const response = await new Promise(resolve => requests.push({page, resolve}));
      if (id === latestRequest.current) setSnapshot(response);
    }
    return h('main', null,
      h(DataTable, {id: 'async-supplies', caption: 'Workshop supplies', rows: [snapshot],
        columns, getRowId: row => row.item}),
      h(Pagination, {label: 'Supply pages', page: snapshot.page, totalPages: snapshot.totalPages,
        onPageChange: requestPage}),
      h(CollectionToolbar, {csvLabel: 'Download displayed page',
        csv: {filename: 'displayed-supplies', headers: ['Item'], rows: [[snapshot.item]]}}));
  }

  async function verifySnapshot({page, totalPages, item}) {
    assert.equal(currentPage(document), String(page));
    assert.deepEqual(rowNames(document), [item]);
    assert.equal(Boolean(document.querySelector('nav [aria-label="Page 3"]')), totalPages === 3);
    download.reset();
    await act(async () => {
      const button = [...document.querySelectorAll('button')]
        .find(node => node.textContent === 'Download displayed page');
      assert.ok(button);
      button.click();
    });
    assert.equal(download.read()?.filename, 'displayed-supplies.csv');
    assert.deepEqual(await download.read().bytes, Buffer.from(`"Item"\r\n"${item}"\r\n`));
  }

  const app = createRoot(document.getElementById('root'));
  try {
    await act(async () => app.render(h(Host)));
    for (const page of [2, 3, 2]) {
      await act(async () => {
        const button = document.querySelector(`nav button[aria-label="Page ${page}"]`);
        assert.ok(button);
        button.click();
      });
      await verifySnapshot(initial);
    }
    assert.deepEqual(requests.map(request => request.page), [2, 3, 2]);

    const final = {page: 2, totalPages: 2, item: 'New bench pads'};
    await act(async () => requests[2].resolve(final));
    await verifySnapshot(final);
    await act(async () => requests[1].resolve({page: 3, totalPages: 3, item: 'Late cones'}));
    await verifySnapshot(final);
    // Matching the most recent page number cannot distinguish the two Page 2 requests.
    await act(async () => requests[0].resolve({page: 2, totalPages: 3, item: 'Stale bench pads'}));
    await verifySnapshot(final);
  } finally {
    await act(async () => app.unmount());
    window.close();
  }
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
  await verifyAsyncReactCollection();
  console.log('Packed React async pagination keeps rows, pager and CSV on the latest response');
}
