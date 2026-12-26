import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act, createElement as h, useState} from 'react';
import {renderToString as renderReact} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {clientDocument, runClientProof} from '../solid/verify-helpers.mjs';

const initialPage = 2;
const options = {page: initialPage, totalPages: 3, label: 'Supply pages', onPageChange() {}};

function createHost() {
  return {
    accept: true,
    submit(page) {
      this.requested = page;
      if (this.accept) this.setPage(page);
    },
  };
}

async function verifyFocus(root, host, interact) {
  const document = root.ownerDocument;
  const current = () => root.querySelector('[aria-current=page]');
  const previous = root.querySelector('li:first-child button');
  const next = root.querySelector('li:last-child button');
  const outside = document.createElement('button');
  root.after(outside);
  const commit = (page, totalPages) => interact(() => host.setPage(page, totalPages));
  const activate = button => interact(() => {
    button.focus();
    button.click();
  });

  const focusOptions = [];
  const {HTMLButtonElement} = document.defaultView;
  const focus = HTMLButtonElement.prototype.focus;
  HTMLButtonElement.prototype.focus = function (options) {
    if (options) focusOptions.push(options);
    focus.call(this, options);
  };
  try {
    await activate(next);
    assert.equal(host.requested, 3);
    assert.equal(next.disabled, true);
    assert.equal(document.activeElement, current());
    assert.equal(current().textContent, '3');

    await commit(initialPage);
    await activate(previous);
    assert.equal(host.requested, 1);
    assert.equal(previous.disabled, true);
    assert.equal(document.activeElement, current());
    assert.equal(current().textContent, '1');

    await commit(initialPage);
    host.accept = false;
    await activate(next);
    assert.equal(host.requested, 3);
    assert.equal(document.activeElement, next);
    assert.equal(current().textContent, '2');
    await commit(host.requested);
    assert.equal(document.activeElement, current());
    assert.equal(current().textContent, '3');

    for (const totalPages of [1, 2]) {
      await commit(initialPage);
      await activate(next);
      assert.equal(host.requested, 3);
      await commit(totalPages, totalPages);
      assert.equal(next.disabled, true);
      assert.equal(current().textContent, String(totalPages));
      assert.ok(document.activeElement === current(), 'a clamped response moves focus off the disabled Next button');
    }

    await commit(initialPage);
    await activate(previous);
    assert.equal(current().textContent, '2');
    assert.equal(document.activeElement, previous);
    outside.focus();
    await commit(host.requested);
    assert.equal(document.activeElement, outside);

    await commit(initialPage);
    await activate(next);
    outside.focus();
    outside.blur();
    await commit(host.requested);
    assert.equal(document.activeElement, document.body);

    await commit(initialPage);
    host.accept = true;
    const first = root.querySelector('[aria-label="Page 1"]');
    await activate(first);
    assert.equal(document.activeElement, first);
    assert.equal(current(), first);
    assert.deepEqual(focusOptions, Array(5).fill({preventScroll: true}));
  } finally {
    HTMLButtonElement.prototype.focus = focus;
  }
}

if (process.argv.includes('--client')) {
  const window = clientDocument(JSON.parse(readFileSync(0, 'utf8')));
  const root = window.document.getElementById('root');
  const existing = root.firstElementChild;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {Pagination} = await import('tesserae/solid/ui');
  const host = createHost();
  const [result, setResult] = createSignal(options);
  host.setPage = (page, totalPages = options.totalPages) => setResult({page, totalPages});
  const dispose = hydrate(() => createComponent(Pagination, {
    ...options, get page() {return result().page;}, get totalPages() {return result().totalPages;},
    onPageChange: next => host.submit(next),
  }), root);
  try {
    assert.equal(root.firstElementChild, existing);
    await verifyFocus(root, host, action => action());
  } finally {
    dispose();
    window.close();
  }
  console.log('Solid Pagination hydration keeps keyboard focus at accepted boundaries');
} else {
  const {Pagination} = await import('tesserae/react/ui');
  const html = renderReact(h(Pagination, options));
  const {window} = new JSDOM(`<div id="root">${html}</div>`);
  const root = window.document.getElementById('root');
  const existing = root.firstElementChild;
  Object.assign(globalThis, {window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true});
  const {hydrateRoot} = await import('react-dom/client');
  const host = createHost();
  const errors = [];
  const interact = action => act(async () => action());
  function App() {
    const [result, setResult] = useState(options);
    host.setPage = (page, totalPages = options.totalPages) => setResult({page, totalPages});
    return h(Pagination, {...options, ...result, onPageChange: next => host.submit(next)});
  }
  let app;
  try {
    await interact(() => {app = hydrateRoot(root, h(App), {onRecoverableError: error => errors.push(error)});});
    assert.equal(root.firstElementChild, existing);
    await verifyFocus(root, host, interact);
    assert.deepEqual(errors, []);
  } finally {
    if (app) await interact(() => app.unmount());
    window.close();
  }
  console.log('React Pagination hydration keeps keyboard focus at accepted boundaries');

  const {createComponent} = await import('solid-js');
  const {generateHydrationScript, renderToString} = await import('solid-js/web');
  const solid = await import('tesserae/solid/ui');
  runClientProof(import.meta.url, {
    html: renderToString(() => createComponent(solid.Pagination, options)), bootstrap: generateHydrationScript(),
  });
}
