import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act, createElement as h, useState} from 'react';
import {renderToString as renderReact} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {clientDocument, runClientProof} from '../solid/verify-helpers.mjs';

const initialItems = ['a', 'b', 'c'].map(id => ({id, label: id.toUpperCase()}));
const options = {items: initialItems, onRemove() {}, onClear() {}, label: 'Supply filters'};

function createHost() {
  return {
    accept: true,
    items: initialItems,
    submit(id) {
      this.requested = id;
      if (this.accept) this.setItems(id === null ? [] : this.items.filter(item => item.id !== id));
    },
  };
}

async function verifyFocus(root, host, interact) {
  const document = root.ownerDocument;
  const group = root.firstElementChild;
  const chip = id => root.querySelector(`[aria-label="Remove filter: ${id.toUpperCase()}"]`);
  const clear = () => root.querySelector('.ts-filter-clear');
  const outside = document.createElement('button');
  root.after(outside);
  const commit = items => interact(() => host.setItems(items));
  const activate = button => interact(() => {button.focus(); button.click();});
  const without = id => initialItems.filter(item => item.id !== id);

  await activate(chip('b'));
  assert.equal(host.requested, 'b');
  assert.equal(document.activeElement, chip('c'));
  await commit(initialItems);
  await activate(chip('c'));
  assert.equal(document.activeElement, chip('b'));
  await commit(initialItems.slice(0, 1));
  await activate(chip('a'));
  assert.equal(document.activeElement, group);

  await commit(initialItems);
  host.accept = false;
  await activate(chip('b'));
  assert.equal(host.requested, 'b');
  assert.equal(document.activeElement, chip('b'));
  assert.equal(root.querySelectorAll('.ts-filter-chip').length, 3);
  await commit(initialItems.map(item => ({...item})));
  assert.equal(document.activeElement, chip('b'));
  await commit(without('b'));
  assert.equal(document.activeElement, chip('c'));

  await commit(initialItems);
  await activate(chip('a'));
  outside.focus();
  outside.blur();
  await commit(without('a'));
  assert.equal(document.activeElement, document.body);

  // Direct blur (including an intentional departure to a nonfocusable surface)
  // has a null relatedTarget. The later host acceptance must not steal focus.
  await commit(initialItems);
  await activate(chip('b'));
  chip('b').blur();
  assert.equal(document.activeElement, document.body);
  await commit(without('b'));
  assert.ok(document.activeElement === document.body, 'accepted removal must not steal focus after direct blur');

  await commit(initialItems);
  await activate(clear());
  clear().blur();
  assert.equal(document.activeElement, document.body);
  await commit([]);
  assert.ok(document.activeElement === document.body, 'accepted clear must not steal focus after direct blur');

  await commit(initialItems);
  await activate(clear());
  assert.equal(host.requested, null);
  assert.equal(document.activeElement, clear());
  await commit([]);
  assert.equal(document.activeElement, group);

  await commit(initialItems);
  host.accept = true;
  await activate(clear());
  assert.equal(document.activeElement, group);
}
if (process.argv.includes('--client')) {
  const window = clientDocument(JSON.parse(readFileSync(0, 'utf8')));
  const root = window.document.getElementById('root');
  const existing = root.firstElementChild;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {AppliedFilters} = await import('tesserae/solid/ui');
  const host = createHost();
  const [items, setItems] = createSignal(initialItems);
  host.setItems = next => {host.items = next; setItems(next);};
  const dispose = hydrate(() => createComponent(AppliedFilters, {
    ...options, get items() {return items();}, onRemove: id => host.submit(id), onClear: () => host.submit(null),
  }), root);
  try {
    assert.equal(root.firstElementChild, existing);
    await verifyFocus(root, host, action => action());
  } finally {
    dispose();
    window.close();
  }
  console.log('Solid AppliedFilters hydration restores focus only after accepted removals');
} else {
  const {AppliedFilters} = await import('tesserae/react/ui');
  const html = renderReact(h(AppliedFilters, options));
  const {window} = new JSDOM(`<div id="root">${html}</div>`);
  const root = window.document.getElementById('root');
  const existing = root.firstElementChild;
  Object.assign(globalThis, {window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true});
  const {hydrateRoot} = await import('react-dom/client');
  const host = createHost();
  const errors = [];
  const interact = action => act(async () => action());
  function App() {
    const [items, setItems] = useState(initialItems);
    host.setItems = next => {host.items = next; setItems(next);};
    return h(AppliedFilters, {...options, items, onRemove: id => host.submit(id), onClear: () => host.submit(null)});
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
  console.log('React AppliedFilters hydration restores focus only after accepted removals');

  const {createComponent} = await import('solid-js');
  const {generateHydrationScript, renderToString} = await import('solid-js/web');
  const solid = await import('tesserae/solid/ui');
  runClientProof(import.meta.url, {
    html: renderToString(() => createComponent(solid.AppliedFilters, options)), bootstrap: generateHydrationScript(),
  });
}
