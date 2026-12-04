import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act, createElement as h, useState} from 'react';
import {renderToString as renderReact} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {clientDocument, runClientProof, semanticTree} from '../solid/verify-helpers.mjs';

const rows = [
  {id: 'a', name: 'Alpha', amount: 9, group: 'East'},
  {id: 'b', name: 'Beta', amount: 2, group: 'East'},
  {id: 'c', name: 'Gamma', amount: 2, group: 'East'},
  {id: 'd', name: '<Delta>', amount: null, group: 'West'},
];
const columns = [
  {id: 'name', label: 'Name', value: row => row.name, rowHeader: true},
  {id: 'amount', label: 'Amount', value: row => row.amount, sortable: true},
];
const props = {
  id: 'test-data', caption: 'Sample records', columns, rows,
  getRowId: row => row.id, getRowGroup: row => row.group,
  getRowDetail: row => row.id === 'b' ? 'Record detail' : undefined,
  searchLabel: 'Filter records',
};
const controlledProps = {...props, id: 'controlled-data', searchQuery: 'Beta'};
const rowNames = root => [...root.querySelectorAll('tbody th[scope="row"]')].map(node => node.textContent);

async function verifyInteractions(root, click, input) {
  const keys = () => rowNames(root);
  const sort = root.querySelector('.ts-data-table-sort');
  const header = sort.closest('th');
  const firstRow = root.querySelector('tbody th[scope="row"]').closest('tr');
  assert.deepEqual(keys(), ['Alpha', 'Beta', 'Gamma', '<Delta>']);
  assert.equal(root.querySelector('td').textContent, '');
  assert.deepEqual([...root.querySelectorAll('th[scope="rowgroup"]')].map(node => node.textContent), ['East','West']);
  assert.equal(root.querySelector('caption').textContent, 'Sample records');
  await click(sort);
  assert.equal(header.getAttribute('aria-sort'), 'ascending');
  assert.deepEqual(keys(), ['Beta', 'Gamma', 'Alpha', '<Delta>']);
  assert.equal(root.querySelectorAll('tbody th[scope="row"]')[2].closest('tr'), firstRow);
  await click(sort);
  assert.equal(header.getAttribute('aria-sort'), 'descending');
  assert.deepEqual(keys(), ['Alpha', 'Beta', 'Gamma', '<Delta>']);

  const toggle = root.querySelector('.ts-data-table-detail-toggle');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(toggle.getAttribute('aria-label'), 'Details: Beta');
  const details = root.querySelector(`#${toggle.getAttribute('aria-controls')}`);
  assert.equal(details.hidden, true);
  await click(toggle);
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(details.hidden, false);
  assert.equal(details.textContent, 'Record detail');

  const search = root.querySelector('input[type=search]');
  await input(search, 'BETA');
  assert.deepEqual(keys(), ['Beta']);
  assert.equal(root.querySelector('output').textContent, '1 of 4 results');
  await input(search, 'not found');
  assert.deepEqual(keys(), []);
  assert.equal(root.querySelector('tbody td').textContent, 'No results');
}

function verifySearch(root, query, names, count) {
  assert.equal(root.querySelector('input[type=search]').value, query);
  assert.deepEqual(rowNames(root), names);
  assert.equal(root.querySelector('output').textContent, count);
}

async function verifyControlledSearch(root, edit, update, requests) {
  const input = root.querySelector('input[type=search]');
  verifySearch(root, 'Beta', ['Beta'], '1 of 4 results');
  await edit(input, 'Alpha');
  assert.deepEqual(requests, ['Alpha']);
  verifySearch(root, 'alpha', ['Alpha'], '1 of 4 results');
  await edit(input, 'rejected');
  assert.deepEqual(requests, ['Alpha', 'rejected']);
  verifySearch(root, 'alpha', ['Alpha'], '1 of 4 results');
  await update({searchQuery: 'Gamma'});
  verifySearch(root, 'Gamma', ['Gamma'], '1 of 4 results');
  await update({searchMode: 'manual', searchQuery: 'remote match', rows: [rows[1]]});
  verifySearch(root, 'remote match', ['Beta'], '1 row shown');
  await update({rows});
  verifySearch(root, 'remote match', ['Alpha', 'Beta', 'Gamma', '<Delta>'], '4 rows shown');
  await update({rows: []});
  verifySearch(root, 'remote match', [], '0 rows shown');
  assert.deepEqual(requests, ['Alpha', 'rejected']);
}

function domFor(html, controlled = '') {
  return new JSDOM(`<!doctype html><div id="root">${html}</div><div id="controlled">${controlled}</div>`);
}

async function verifyReact(DataTable, ViewState) {
  const dom = domFor(renderReact(h(DataTable, props)), renderReact(h(DataTable, {
    ...controlledProps, onSearchChange() {},
  })));
  const {window} = dom;
  const root = window.document.getElementById('root');
  const existing = root.firstElementChild;
  globalThis.window = window;
  globalThis.document = window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const errors = [];
  const consoleError = console.error;
  console.error = (...error) => errors.push(error);
  const {hydrateRoot} = await import('react-dom/client');
  const requests = [];
  let app, controlled, update;
  function ControlledTable() {
    const [state, setState] = useState(controlledProps);
    update = values => act(async () => setState(previous => ({...previous, ...values})));
    return h(DataTable, {...state, onSearchChange(value) {
      requests.push(value);
      if (value === 'Alpha') setState(previous => ({...previous, searchQuery: 'alpha'}));
    }});
  }
  try {
    await act(async () => { app = hydrateRoot(root, h(DataTable, props), {onRecoverableError: error => errors.push(error)}); });
    assert.equal(root.firstElementChild, existing);
    const change = (node, value) => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(node, value);
      node.dispatchEvent(new window.Event('input', {bubbles: true}));
    };
    const edit = (node, value) => act(async () => change(node, value));
    await verifyInteractions(root, node => act(async () => node.click()), edit);

    const controlledRoot = window.document.getElementById('controlled');
    const existingControlled = controlledRoot.firstElementChild;
    await act(async () => {
      controlled = hydrateRoot(controlledRoot, h(ControlledTable), {onRecoverableError: error => errors.push(error)});
    });
    assert.equal(controlledRoot.firstElementChild, existingControlled);
    await verifyControlledSearch(controlledRoot, edit, values => update(values), requests);

    let attempts = 0;
    await act(async () => app.render(h(ViewState, {state: 'error', onRetry: () => attempts++})));
    assert.equal(root.querySelector('[role=alert]').textContent, 'Something went wrong');
    await act(async () => root.querySelector('button').click());
    assert.equal(attempts, 1);
    await act(async () => app.render(h(ViewState, {state: 'stale'}, 'Previous content')));
    assert.equal(root.querySelector('[role=status]').textContent, 'Showing previously loaded data');
    assert.match(root.textContent, /Previous content/u);
    assert.deepEqual(errors, []);
  } finally {
    if (app) await act(async () => app.unmount());
    if (controlled) await act(async () => controlled.unmount());
    console.error = consoleError;
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    window.close();
  }
}

function solidInput(node, value) {
  node.value = value;
  node.dispatchEvent(new node.ownerDocument.defaultView.Event('input', {bubbles: true}));
}

async function verifySolidClient(payload) {
  const window = clientDocument(payload);
  const root = window.document.getElementById('root');
  const existing = root.firstElementChild;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate, render} = await import('solid-js/web');
  const {DataTable, ViewState} = await import('tesserae/solid/ui');
  const dispose = hydrate(() => createComponent(DataTable, props), root);
  assert.equal(root.firstElementChild, existing);
  await verifyInteractions(root, node => node.click(), solidInput);
  dispose();
  const [state, setState] = createSignal('error');
  let attempts = 0;
  const cleanState = render(() => createComponent(ViewState, {
    get state() {return state();},
    onRetry: () => attempts++,
    children: 'Previous content',
  }), root);
  assert.equal(root.querySelector('[role=alert]').textContent, 'Something went wrong');
  root.querySelector('button').click();
  assert.equal(attempts, 1);
  setState('stale');
  assert.equal(root.querySelector('[role=status]').textContent, 'Showing previously loaded data');
  assert.match(root.textContent, /Previous content/u);
  cleanState();
  window.close();
}

async function verifySolidControlled(payload) {
  const window = clientDocument(payload);
  const root = window.document.getElementById('root');
  const existing = root.firstElementChild;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {DataTable} = await import('tesserae/solid/ui');
  const [state, setState] = createSignal(controlledProps);
  const update = values => setState(previous => ({...previous, ...values}));
  const requests = [];
  const dispose = hydrate(() => createComponent(DataTable, {
    ...controlledProps,
    get rows() {return state().rows;},
    get searchQuery() {return state().searchQuery;},
    get searchMode() {return state().searchMode;},
    onSearchChange(value) {
      requests.push(value);
      if (value === 'Alpha') update({searchQuery: 'alpha'});
    },
  }), root);
  assert.equal(root.firstElementChild, existing);
  await verifyControlledSearch(root, solidInput, update, requests);
  dispose();
  window.close();
}

if (process.argv.includes('--client')) {
  const payload = JSON.parse(readFileSync(0, 'utf8'));
  if (payload.controlled) {
    await verifySolidControlled(payload);
    console.log('Solid DataTable controlled and manual search hydration passed');
  } else {
    await verifySolidClient(payload);
    console.log('Solid DataTable hydration, sorting, filtering, grouping, details and view states passed');
  }
} else {
  const react = await import('tesserae/react/ui');
  const solid = await import('tesserae/solid/ui');
  const {createComponent} = await import('solid-js');
  const {generateHydrationScript, renderToString} = await import('solid-js/web');
  const reactHTML = renderReact(h(react.DataTable, props));
  const solidHTML = renderToString(() => createComponent(solid.DataTable, props));
  const reactDOM = domFor(reactHTML);
  const solidDOM = domFor(solidHTML);
  assert.deepEqual(
    semanticTree(reactDOM.window.document.querySelector('table')),
    semanticTree(solidDOM.window.document.querySelector('table')),
  );
  assert.equal(reactDOM.window.document.querySelector('delta'), null);
  assert.equal(solidDOM.window.document.querySelector('delta'), null);
  reactDOM.window.close();
  solidDOM.window.close();
  for (const [component, attributes] of [
    ['DataTable', controlledProps],
    ['DataTable', {...controlledProps, searchQuery: 'remote match', searchMode: 'manual'}],
    ['Badge', {tone: 'warning', children: 'Review'}],
    ['Panel', {title: 'Example', headingLevel: 4, actions: 0, children: 'Body'}],
    ['EmptyState', {title: 'No data', description: 'Select a filter'}],
    ['ViewState', {state: 'loading', description: 'Waiting for records'}],
    ['ViewState', {state: 'empty', action: 'Browse topics'}],
    ['ViewState', {state: 'ready', children: 'Report ready'}],
  ]) {
    const a = domFor(renderReact(h(react[component], attributes)));
    const b = domFor(renderToString(() => createComponent(solid[component], attributes)));
    assert.deepEqual(
      semanticTree(a.window.document.querySelector('#root').firstElementChild),
      semanticTree(b.window.document.querySelector('#root').firstElementChild),
    );
    a.window.close();
    b.window.close();
  }
  const controlledHTML = renderToString(() => createComponent(solid.DataTable, {
    ...controlledProps, onSearchChange() {},
  }));
  for (const fixture of [
    {...controlledProps, searchLabel: undefined},
    {...controlledProps, searchLabel: undefined, searchMode: 'manual'},
  ]) {
    for (const html of [renderReact(h(react.DataTable, fixture)),
      renderToString(() => createComponent(solid.DataTable, fixture))]) {
      const dom = domFor(html);
      assert.equal(dom.window.document.querySelector('input[type=search]'), null);
      assert.deepEqual(rowNames(dom.window.document), fixture.searchMode === 'manual' ? rows.map(row => row.name) : ['Beta']);
      dom.window.close();
    }
  }
  await verifyReact(react.DataTable, react.ViewState);
  console.log('React DataTable hydration, sorting, filtering, grouping, details, controlled search and view states passed');
  runClientProof(import.meta.url, {html: solidHTML, bootstrap: generateHydrationScript()});
  runClientProof(import.meta.url, {html: controlledHTML, bootstrap: generateHydrationScript(), controlled: true});
}
