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

async function withClientWindow(run) {
  const {window} = new JSDOM('<!doctype html><div id="root" class="ts-scope"></div>');
  Object.assign(globalThis, {window, document: window.document, Node: window.Node, Element: window.Element});
  try {
    await run(window);
  } finally {
    window.close();
  }
}

async function verifyClient(window, mount, verify = async (window, interact) => {
  verifyView(window.document);
  await verifyCollectionReplay(window, interact);
}) {
  const root = window.document.getElementById('root');
  const {interact, dispose} = await mount(root);
  try {
    await verify(window, interact);
  } finally {
    await dispose();
    root.replaceChildren();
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
async function verifyAsyncCollection(window, mount) {
  for (const staleFirst of [false, true]) {
    await verifyAsyncCollectionOrder(window, mount, staleFirst);
  }
}

async function verifyAsyncCollectionOrder(window, mount, staleFirst) {
  const initial = {page: 1, totalPages: 3, item: 'Stored mats'};
  const columns = [{id: 'item', label: 'Item', value: row => row.item, rowHeader: true}];
  const requests = [];
  let latest = 0;

  function view(snapshot, commit) {
    return {
      table: {id: 'async-supplies', caption: 'Workshop supplies', rows: [snapshot],
        columns, getRowId: row => row.item},
      pager: {label: 'Supply pages', page: snapshot.page, totalPages: snapshot.totalPages,
        onPageChange(page) {
          const id = ++latest;
          let resolve;
          const response = new Promise(done => { resolve = done; });
          const settled = response.then(data => {
            if (id === latest) commit(data);
          });
          requests.push({page, settle(data) { resolve(data); return settled; }});
        }},
      toolbar: {csvLabel: 'Download displayed page',
        csv: {filename: 'displayed-supplies', headers: ['Item'], rows: [[snapshot.item]]}},
    };
  }

  await verifyClient(window, root => mount(root, initial, view), async (clientWindow, interact) => {
    const {document} = clientWindow;
    const download = captureDownload(clientWindow);

    async function verifySnapshot({page, totalPages, item}) {
      assert.equal(currentPage(document), String(page));
      assert.deepEqual(rowNames(document), [item]);
      assert.equal(Boolean(document.querySelector('nav [aria-label="Page 3"]')), totalPages === 3);
      download.reset();
      await interact(() => {
        const button = [...document.querySelectorAll('button')]
          .find(node => node.textContent === 'Download displayed page');
        assert.ok(button);
        button.click();
      });
      assert.equal(download.read()?.filename, 'displayed-supplies.csv');
      assert.deepEqual(await download.read().bytes, Buffer.from(`"Item"\r\n"${item}"\r\n`));
    }

    for (const page of [2, 3, 2]) {
      await interact(() => {
        const button = document.querySelector(`nav button[aria-label="Page ${page}"]`);
        assert.ok(button);
        button.click();
      });
      await verifySnapshot(initial);
    }
    assert.deepEqual(requests.map(request => request.page), [2, 3, 2]);

    const final = {page: 2, totalPages: 2, item: 'New bench pads'};
    const settlePageThree = () => interact(() => requests[1].settle({page: 3, totalPages: 3, item: 'Late cones'}));
    if (staleFirst) {
      // An older request must not commit even if nothing new has committed yet.
      await settlePageThree();
      await verifySnapshot(initial);
    }
    await interact(() => requests[2].settle(final));
    await verifySnapshot(final);
    if (!staleFirst) {
      await settlePageThree();
      await verifySnapshot(final);
    }
    // Matching the most recent page number cannot distinguish the two Page 2 requests.
    await interact(() => requests[0].settle({page: 2, totalPages: 3, item: 'Stale bench pads'}));
    await verifySnapshot(final);
  });
}

if (process.argv.includes('--browser')) {
  assert.equal(import.meta.resolve('tesserae/solid/ui'), resolve('solid/ui-client.js'));
  // The compiled Solid client registers delegated events on this document at import.
  // Keep it alive across remounts so all three client replays get those handlers.
  await withClientWindow(async window => {
    const {render} = await import('solid-js/web');
    const {createComponent, createMemo, createSignal, mergeProps} = await import('solid-js');
    const {solidView} = await import('./consumer.mjs');
    const {DataTable, Pagination, CollectionToolbar} = await import('tesserae/solid/ui');
    const mount = (root, view) => ({interact: action => action(), dispose: render(view, root)});
    await verifyClient(window, root => mount(root, solidView));
    await verifyAsyncCollection(window, (root, initial, view) => mount(root, () => {
      const [snapshot, setSnapshot] = createSignal(initial);
      const props = createMemo(() => view(snapshot(), setSnapshot));
      return [createComponent(DataTable, mergeProps(() => props().table)),
        createComponent(Pagination, mergeProps(() => props().pager)),
        createComponent(CollectionToolbar, mergeProps(() => props().toolbar))];
    }));
    console.log('Packed Solid async pagination keeps rows, pager and CSV on the latest response');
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
  const {act, createElement, useState} = await import('react');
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
  await withClientWindow(async window => {
    async function mount(root, View) {
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      const {createRoot} = await import('react-dom/client');
      const app = createRoot(root);
      const interact = action => act(async () => action());
      await interact(() => app.render(createElement(View)));
      return {interact, dispose: () => interact(() => app.unmount())};
    }
    await verifyClient(window, root => mount(root, reactView));
    const {DataTable, Pagination, CollectionToolbar} = await import('tesserae/react/ui');
    await verifyAsyncCollection(window, (root, initial, view) => mount(root, function AsyncHost() {
      const [snapshot, setSnapshot] = useState(initial);
      const {table, pager, toolbar} = view(snapshot, setSnapshot);
      return createElement('main', null, createElement(DataTable, table),
        createElement(Pagination, pager), createElement(CollectionToolbar, toolbar));
    }));
    console.log('Packed React async pagination keeps rows, pager and CSV on the latest response');
  });
}
