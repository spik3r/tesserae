import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act, createElement as h, useState} from 'react';
import {renderToString as renderReact} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {clientDocument, runClientProof, semanticTree} from '../solid/verify-helpers.mjs';
import {matchRuns} from '../common/ui-data.js';

const makeRuns = tuples => tuples.map(([name, ids]) => ({name, rows: ids.map(id => ({id}))}));
const oldRuns = matchRuns(makeRuns([['East', ['a', 'b']], ['West', ['gap']], ['East', ['c']]]));
assert.deepEqual(matchRuns(makeRuns([['East', ['a', 'c']], ['West', ['gap']], ['East', ['b']]]), oldRuns).keys,
  ['run:2', 'run:1', 'run:0']);
assert.deepEqual(matchRuns(makeRuns([['East', ['a', 'b']], ['West', ['gap']], ['East', ['c']]]), oldRuns).keys,
  ['run:0', 'run:1', 'run:2']);
assert.deepEqual(matchRuns(makeRuns([['West', ['a']], ['East', ['fresh']]]), oldRuns).keys,
  ['run:3', 'run:4']);

// A saturated chain of previously matched runs cannot satisfy any extra
// section, even though each extra section can reach the entire chain.
const saturatedRuns = 1000;
const saturatedOld = Array.from({length: saturatedRuns}, () => ['East', []]);
const saturatedNew = Array.from({length: 2 * saturatedRuns}, () => ['East', []]);
for (let index = 0; index < saturatedRuns; index++) {
  for (const previous of [index, index + 1].filter(value => value < saturatedRuns)) {
    const id = `overlap:${index}:${previous}`;
    saturatedOld[previous][1].push(id);
    saturatedNew[index][1].push(id);
  }
}
for (let index = saturatedRuns; index < saturatedNew.length; index++) {
  saturatedOld[0][1].push(`extra:${index}`);
  saturatedNew[index][1].push(`extra:${index}`);
}
const separateRuns = runs => makeRuns(runs.flatMap((run, index) => index === runs.length - 1
  ? [run] : [run, ['West', [`split:${index}`]]]));
const saturatedPrior = matchRuns(separateRuns(saturatedOld));
const saturatedResult = matchRuns(separateRuns(saturatedNew), saturatedPrior);
assert.deepEqual(saturatedResult.keys, Array.from({length: 4 * saturatedRuns - 1}, (_, index) => `run:${index}`));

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
const refreshProps = {
  ...props,
  getRowDetail: row => row.id === 'b' ? `Detail for ${row.name}` : undefined,
  getRowActions: (row, label) => `Action for ${label} at ${row.amount}`,
};
const controlledProps = {...props, id: 'controlled-data', searchQuery: 'Beta', sortState: null};
const interleaved = [rows[0], rows[3], rows[1], rows[2]];
const ascending = {id: 'amount', direction: 'ascending'};
const descending = {id: 'amount', direction: 'descending'};
const rowNames = root => [...root.querySelectorAll('tbody th[scope="row"]')].map(node => node.textContent);

function verifySortIndicator(root, direction) {
  const indicators = root.querySelectorAll('.ts-data-table-sort-indicator');
  assert.equal(indicators.length, direction ? 1 : 0);
  if (!direction) return;
  const indicator = indicators[0];
  assert.equal(indicator.getAttribute('aria-hidden'), 'true');
  assert.equal(indicator.closest('th').getAttribute('aria-sort'), direction);
  assert.equal(indicator.closest('th').textContent, 'Amount');
}

async function verifyInteractions(root, click, input) {
  const keys = () => rowNames(root);
  const sort = root.querySelector('.ts-data-table-sort');
  const firstRow = root.querySelector('tbody th[scope="row"]').closest('tr');
  assert.deepEqual(keys(), ['Alpha', 'Beta', 'Gamma', '<Delta>']);
  assert.equal(root.querySelector('td').textContent, '');
  assert.deepEqual([...root.querySelectorAll('th[scope="rowgroup"]')].map(node => node.textContent), ['East','West']);
  assert.equal(root.querySelector('caption').textContent, 'Sample records');
  verifySortIndicator(root);
  await click(sort);
  verifySortIndicator(root, 'ascending');
  assert.equal(sort.textContent, 'Amount');
  assert.deepEqual(keys(), ['Beta', 'Gamma', 'Alpha', '<Delta>']);
  assert.equal(root.querySelectorAll('tbody th[scope="row"]')[2].closest('tr'), firstRow);
  await click(sort);
  verifySortIndicator(root, 'descending');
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

async function verifyControlledSort(root, click, update, requests) {
  const sortHeader = () => root.querySelector('[aria-sort]');
  const sortButton = () => root.querySelector('.ts-data-table-sort');
  const defaultOrder = ['Alpha', 'Beta', 'Gamma', '<Delta>'];
  const manualOrder = ['Alpha', '<Delta>', 'Beta', 'Gamma'];
  await update({rows: interleaved, searchMode: 'manual', sortState: null});
  assert.equal(sortHeader(), null);
  assert.deepEqual(rowNames(root), defaultOrder);

  await click(sortButton());
  assert.deepEqual(requests, [ascending]);
  assert.equal(sortHeader(), null);
  verifySortIndicator(root);
  assert.deepEqual(rowNames(root), defaultOrder);

  await update({sortState: ascending});
  assert.equal(sortHeader().getAttribute('aria-sort'), 'ascending');
  assert.deepEqual(rowNames(root), ['Beta', 'Gamma', 'Alpha', '<Delta>']);
  await click(sortButton());
  assert.deepEqual(requests, [ascending, descending]);
  assert.equal(sortHeader().getAttribute('aria-sort'), 'descending');
  assert.deepEqual(rowNames(root), defaultOrder);

  for (const sortState of [null, {...ascending, id: 'missing'}, {...ascending, id: 'name'},
    {...ascending, direction: 'invalid'}]) {
    await update({sortState});
    assert.equal(sortHeader(), null);
    verifySortIndicator(root);
    assert.deepEqual(rowNames(root), defaultOrder);
  }

  await update({sortState: ascending, sortMode: 'manual'});
  const groupRows = [...root.querySelectorAll('tbody')];
  assert.deepEqual(groupRows.map(group => group.getAttribute('aria-label')), ['East', 'West', 'East']);
  assert.deepEqual(rowNames(root), manualOrder);
  assert.equal(sortHeader().getAttribute('aria-sort'), 'ascending');
  await click(sortButton());
  assert.equal(sortHeader().getAttribute('aria-sort'), 'descending');
  await click(sortButton());
  assert.deepEqual(requests, [ascending, descending, descending, ascending]);
  verifySortIndicator(root, 'descending');
  assert.deepEqual(rowNames(root), manualOrder);
  assert.deepEqual([...root.querySelectorAll('tbody')], groupRows);

  await update({columns: [columns[0], {...columns[1], sortable: false}]});
  assert.equal(sortHeader(), null);
  assert.equal(sortButton(), null);
  verifySortIndicator(root);
  assert.deepEqual(rowNames(root), manualOrder);

  await update({columns, sortState: undefined});
  await click(sortButton());
  assert.deepEqual(requests, [ascending, descending, descending, ascending, ascending]);
  assert.equal(sortHeader(), null);
  assert.deepEqual(rowNames(root), manualOrder);
}

async function verifyManualUngroupedRefresh(root, click, update) {
  const initialRows = rows.slice(0, 3);
  await update({rows: initialRows, getRowGroup: undefined, searchMode: 'manual', sortMode: 'manual', sortState: ascending});
  const body = root.querySelector('tbody');
  assert.deepEqual(rowNames(root), ['Alpha', 'Beta', 'Gamma']);
  const toggle = body.querySelector('.ts-data-table-detail-toggle');
  const detail = root.ownerDocument.getElementById(toggle.getAttribute('aria-controls'));
  toggle.focus();
  await click(toggle);
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(detail.hidden, false);

  const added = {id: 'new', name: 'New', amount: 8};
  for (const [nextRows, names] of [
    [[added, ...initialRows], ['New', 'Alpha', 'Beta', 'Gamma']],
    [initialRows.slice(1), ['Beta', 'Gamma']],
  ]) {
    await update({rows: nextRows.map(row => ({...row}))});
    assert.deepEqual(rowNames(root), names);
    assert.ok(root.querySelector('.ts-data-table-detail-toggle') === toggle, 'Manual ungrouped refresh replaces a retained row control');
    assert.equal(root.querySelector('tbody'), body);
    assert.equal(root.ownerDocument.activeElement, toggle);
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(root.ownerDocument.getElementById(toggle.getAttribute('aria-controls')), detail);
    assert.equal(detail.textContent, 'Record detail');
    assert.equal(detail.hidden, false);
    assert.equal(root.querySelector('[aria-sort]').getAttribute('aria-sort'), 'ascending');
  }
}

async function verifyManualGroupedRefresh(root, click, update) {
  const first = {id: 'leading-east', name: 'Leading East', amount: 1, group: 'East'};
  const prefix = {id: 'same-run-prefix', name: 'Same-run prefix', amount: 8, group: 'East'};
  const retained = [rows[0], rows[1], rows[2]];
  const earlier = [first, rows[3]];
  const initial = [...earlier, ...retained];
  const groups = ['East', 'West', 'East'];
  await update({rows: initial, getRowGroup: props.getRowGroup, searchMode: 'manual', sortMode: 'manual', sortState: ascending});
  const details = () => root.querySelector('button[aria-label="Details: Beta"]');
  const toggle = details();
  const body = toggle.closest('tbody');
  const detail = root.ownerDocument.getElementById(toggle.getAttribute('aria-controls'));
  toggle.focus();
  if (toggle.getAttribute('aria-expanded') !== 'true') await click(toggle);

  const verify = async (next, labels) => {
    await update({rows: next.map(row => ({...row}))});
    assert.deepEqual([...root.querySelectorAll('th[scope="rowgroup"]')].map(node => node.textContent), labels);
    assert.deepEqual(rowNames(root), next.map(row => row.name));
    assert.ok(details() === toggle, 'Manual grouped refresh replaces a retained row control');
    assert.equal(root.querySelector('[aria-sort]').getAttribute('aria-sort'), 'ascending');
    assert.equal(toggle.closest('tbody'), body);
    assert.equal(root.ownerDocument.activeElement, toggle);
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(root.ownerDocument.getElementById(toggle.getAttribute('aria-controls')), detail);
    assert.equal(detail.textContent, 'Record detail');
    assert.equal(detail.hidden, false);
  };
  await verify([...earlier, prefix, ...retained], groups);
  await verify([...earlier, ...retained.slice(1)], groups);
  // A positional or same-label occurrence key would remount the surviving East run.
  await verify(retained.slice(1), ['East']);
  await verify([...earlier, ...retained.slice(1)], groups);
}


async function verifyManualRegrouping(root, click, update) {
  const initial = [rows[0], rows[1], rows[3], rows[2]];
  const reordered = [rows[0], rows[2], rows[3], rows[1]];
  await update({rows: initial, getRowGroup: props.getRowGroup, searchMode: 'manual', sortMode: 'manual', sortState: ascending});
  const toggle = root.querySelector('button[aria-label="Details: Beta"]');
  const body = toggle.closest('tbody');
  const detail = root.ownerDocument.getElementById(toggle.getAttribute('aria-controls'));
  const oldBodies = [...root.querySelectorAll('tbody')];
  toggle.focus();
  if (toggle.getAttribute('aria-expanded') !== 'true') await click(toggle);
  await update({rows: reordered.map(row => ({...row}))});
  assert.deepEqual(rowNames(root), reordered.map(row => row.name));
  assert.deepEqual([...root.querySelectorAll('tbody')].map(group => group.getAttribute('aria-label')), ['East', 'West', 'East']);
  assert.ok(root.querySelector('button[aria-label="Details: Beta"]') === toggle,
    'Regrouping replaces an avoidably retained row control');
  assert.ok(toggle.closest('tbody') === body);
  const newBodies = [...root.querySelectorAll('tbody')];
  assert.ok(newBodies[0] === oldBodies[2] && newBodies[1] === oldBodies[1] && newBodies[2] === oldBodies[0],
    'Regrouping must reuse each compatible tbody when possible');
  assert.ok(root.ownerDocument.activeElement === toggle, 'Regrouping loses focus on the retained control');
  assert.ok(root.ownerDocument.getElementById(toggle.getAttribute('aria-controls')) === detail);
  assert.equal(detail.hidden, false);
  assert.equal(detail.textContent, 'Record detail');

  const outside = root.ownerDocument.createElement('button');
  root.after(outside);
  outside.focus();
  await update({rows: initial.map(row => ({...row}))});
  assert.ok(root.ownerDocument.activeElement === outside, 'Regrouping must not steal focus from another control');
  outside.remove();
  const intentionallyBlurred = root.querySelector('button[aria-label="Details: Beta"]');
  intentionallyBlurred.focus();
  intentionallyBlurred.blur();
  await update({rows: reordered.map(row => ({...row}))});
  assert.ok(root.ownerDocument.activeElement === root.ownerDocument.body, 'Regrouping must not undo an intentional blur');
  const retained = root.querySelector('button[aria-label="Details: Beta"]');
  retained.focus();
  await update({rows: reordered.filter(row => row.id !== 'b')});
  assert.equal(retained.isConnected, false);
  assert.ok(root.ownerDocument.activeElement === root.ownerDocument.body, 'Regrouping must not restore a detached control');
}

function domFor(html, controlled = '') {
  return new JSDOM(`<!doctype html><div id="root">${html}</div><div id="controlled">${controlled}</div>`);
}

async function verifyReact(DataTable, ViewState) {
  const dom = domFor(renderReact(h(DataTable, props)), renderReact(h(DataTable, {
    ...controlledProps, onSearchChange() {}, onSortChange() {},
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
  const sortRequests = [];
  let app, controlled, update;
  function ControlledTable() {
    const [state, setState] = useState(controlledProps);
    update = values => act(async () => setState(previous => ({...previous, ...values})));
    return h(DataTable, {
      ...state,
      onSearchChange(value) {
        requests.push(value);
        if (value === 'Alpha') setState(previous => ({...previous, searchQuery: 'alpha'}));
      },
      onSortChange(sort) {
        sortRequests.push(sort);
        if (sort.direction === 'descending') setState(previous => ({...previous, sortState: sort}));
      },
    });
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
    await verifyControlledSort(controlledRoot, node => act(async () => node.click()), values => update(values), sortRequests);
    await verifyManualUngroupedRefresh(controlledRoot, node => act(async () => node.click()), values => update(values));
    await verifyManualGroupedRefresh(controlledRoot, node => act(async () => node.click()), values => update(values));
    await verifyManualRegrouping(controlledRoot, node => act(async () => node.click()), values => update(values));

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
  const sortRequests = [];
  const dispose = hydrate(() => createComponent(DataTable, {
    ...controlledProps,
    get columns() {return state().columns;},
    get rows() {return state().rows;},
    get getRowGroup() {return state().getRowGroup;},
    get searchQuery() {return state().searchQuery;},
    get searchMode() {return state().searchMode;},
    get sortMode() {return state().sortMode;},
    get sortState() {return state().sortState;},
    onSearchChange(value) {
      requests.push(value);
      if (value === 'Alpha') update({searchQuery: 'alpha'});
    },
    onSortChange(sort) {
      sortRequests.push(sort);
      if (sort.direction === 'descending') update({sortState: sort});
    },
  }), root);
  assert.equal(root.firstElementChild, existing);
  await verifyControlledSearch(root, solidInput, update, requests);
  await verifyControlledSort(root, node => node.click(), update, sortRequests);
  await verifyManualUngroupedRefresh(root, node => node.click(), update);
  await verifyManualGroupedRefresh(root, node => node.click(), update);
  await verifyManualRegrouping(root, node => node.click(), update);
  dispose();
  window.close();
}

async function verifySolidRefresh(payload) {
  const window = clientDocument(payload);
  const root = window.document.getElementById('root');
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {DataTable} = await import('tesserae/solid/ui');
  const [data, setData] = createSignal(rows);
  const toggle = root.querySelector('.ts-data-table-detail-toggle');
  const row = toggle.closest('tr');
  const detail = window.document.getElementById(toggle.getAttribute('aria-controls'));
  const dispose = hydrate(() => createComponent(DataTable, {...refreshProps, get rows() {return data();}}), root);
  try {
    assert.equal(root.querySelector('.ts-data-table-detail-toggle'), toggle);
    toggle.focus();
    toggle.click();
    const refreshed = rows.map(item => item.id === 'b' ? {...item, name: 'Updated Beta', amount: 5} : {...item});
    setData(refreshed);
    assert.equal(root.querySelector('.ts-data-table-detail-toggle'), toggle, 'refresh keeps the existing detail control');
    assert.equal(toggle.closest('tr'), row);
    assert.equal(window.document.activeElement, toggle);
    assert.deepEqual(rowNames(root), ['Alpha', 'Updated Beta', 'Gamma', '<Delta>']);
    assert.equal(toggle.getAttribute('aria-label'), 'Details: Updated Beta');
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.ok([...row.cells].some(cell => cell.textContent === '5'));
    assert.equal(row.querySelector('.ts-data-table-actions').textContent, 'Action for Updated Beta at 5');
    assert.equal(detail.textContent, 'Detail for Updated Beta');

    setData([refreshed[1], refreshed[0], refreshed[2], refreshed[3]]);
    assert.deepEqual(rowNames(root), ['Updated Beta', 'Alpha', 'Gamma', '<Delta>']);
    assert.equal(root.querySelector('tbody th[scope=row]').closest('tr'), row);
    assert.equal(window.document.getElementById(toggle.getAttribute('aria-controls')), detail);
    assert.equal(toggle.getAttribute('aria-controls'), 'test-data-detail-0');

    setData(refreshed.filter(item => item.id !== 'b'));
    assert.deepEqual(rowNames(root), ['Alpha', 'Gamma', '<Delta>']);
    assert.equal(row.isConnected, false);
    assert.equal(detail.isConnected, false);
    assert.equal(root.querySelector('.ts-data-table-detail-toggle'), null);
  } finally {
    dispose();
    window.close();
  }
}

if (process.argv.includes('--client')) {
  const payload = JSON.parse(readFileSync(0, 'utf8'));
  if (payload.refresh) {
    await verifySolidRefresh(payload);
    console.log('Solid DataTable refresh keeps keyed rows and focused controls while updating row content');
  } else if (payload.controlled) {
    await verifySolidControlled(payload);
    console.log('Solid DataTable controlled and manual search and sort hydration passed');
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
    ['DataTable', {...props, sortState: ascending}],
    ['DataTable', {...props, sortMode: 'manual'}],
    ['DataTable', {...props, rows: interleaved, sortState: ascending, sortMode: 'manual'}],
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
    if (component === 'DataTable') {
      assert.equal(a.window.document.querySelector('.ts-data-table-sort'), null);
      assert.equal(a.window.document.querySelector('[aria-sort]')?.getAttribute('aria-sort'), attributes.sortState?.direction);
      verifySortIndicator(a.window.document, attributes.sortState?.direction);
    }
    a.window.close();
    b.window.close();
  }
  const catalog = {
    id: 'catalog', caption: 'Acquisitions', getRowId: row => row.id,
    rows: ['', '  ', null, 'Print', 0, false].map((name, index) => ({id: `MS-${41 + index}`, name})),
    columns: [columns[0], {id: 'accession', label: 'Accession', value: row => row.id}],
    selection: {selectedIds: [], onChange() {}}, getRowDetail: row => row.id,
    getRowActions: (_, label) => `Review ${label}`,
  };
  for (const html of [renderReact(h(react.DataTable, catalog)),
    renderToString(() => createComponent(solid.DataTable, catalog))]) {
    const dom = domFor(html);
    const {document} = dom.window;
    const labels = ['MS-41', 'MS-42', 'MS-43', 'Print', '0', 'false'];
    assert.deepEqual([...document.querySelectorAll('tbody input, tbody button')].map(node => node.getAttribute('aria-label')),
      labels.flatMap(label => [`Select ${label}`, `Details: ${label}`]));
    assert.deepEqual([...document.querySelectorAll('td.ts-data-table-actions')].map(node => node.textContent),
      labels.map(label => `Review ${label}`));
    assert.deepEqual(rowNames(document), ['', '  ', '', 'Print', '0', 'false']);
    dom.window.close();
  }
  const controlledHTML = renderToString(() => createComponent(solid.DataTable, {
    ...controlledProps, onSearchChange() {}, onSortChange() {},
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
  console.log('React DataTable hydration, controlled search and sort, grouping, details and view states passed');
  runClientProof(import.meta.url, {html: solidHTML, bootstrap: generateHydrationScript()});
  runClientProof(import.meta.url, {html: controlledHTML, bootstrap: generateHydrationScript(), controlled: true});
  runClientProof(import.meta.url, {
    html: renderToString(() => createComponent(solid.DataTable, refreshProps)), bootstrap: generateHydrationScript(), refresh: true,
  });
}
