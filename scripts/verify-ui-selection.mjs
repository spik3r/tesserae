import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act, createElement as h, useState} from 'react';
import {renderToString as renderReact} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {clientDocument, runClientProof, semanticTree} from '../solid/verify-helpers.mjs';

const rows = [
  {id: 'a', label: 'Alpha', group: 'East'},
  {id: 'b', label: 'Beta', group: 'East'},
  {id: 'c', label: 'Gamma', group: 'West'},
];
const props = {
  id: 'selection-test', caption: 'Supplies', rows, searchQuery: '',
  columns: [{id: 'name', label: 'Item', value: row => row.label, rowHeader: true}],
  getRowId: row => row.id, getRowGroup: row => row.group,
  getRowDetail: row => row.id === 'b' ? 'Record details' : undefined,
  getRowActions: () => 'Record action',
};
const initialIds = ['off-page', 'b'];
const selection = (selectedIds, onChange, isRowSelectable) => ({
  selectedIds, onChange, isRowSelectable, selectAllLabel: 'Mark visible records',
  getRowLabel: (row, rowLabel) => `Mark ${rowLabel} (${row.id})`,
});

async function verifySelection(root, click, update, onRequest) {
  const header = root.querySelector('thead input');
  const row = id => root.querySelector(`tbody input[aria-label$="(${id})"]`);
  const requests = [];
  onRequest(ids => {requests.push(ids);});

  assert.equal(header.getAttribute('aria-label'), 'Mark visible records');
  assert.equal(header.getAttribute('aria-checked'), null);
  assert.equal(header.checked, false);
  assert.equal(header.indeterminate, true);
  assert.equal(row('b').checked, true);
  assert.equal(root.querySelector('th[scope=rowgroup]').colSpan, 4);
  assert.equal(root.querySelector('.ts-data-table-detail').colSpan, 4);
  await click(root.querySelector('tbody th[scope=row]'));
  assert.deepEqual(requests, []);

  await click(row('a'));
  assert.deepEqual(requests.at(-1), ['off-page', 'b', 'a']);
  assert.equal(row('a').checked, false);
  header.focus();
  await click(header);
  assert.deepEqual(requests.at(-1), ['off-page', 'b', 'a', 'c']);
  assert.equal(header.checked, false);
  assert.equal(header.indeterminate, true);
  assert.equal(root.ownerDocument.activeElement, header);

  onRequest(ids => ids.filter(id => id !== 'c'));
  await click(header);
  assert.equal(row('a').checked, true);
  assert.equal(row('c').checked, false);
  assert.equal(header.indeterminate, true);

  onRequest(ids => {
    requests.push(ids);
    return ids;
  });
  await click(header);
  assert.deepEqual(requests.at(-1), ['off-page', 'b', 'a', 'c']);
  assert.equal(header.checked, true);
  assert.equal(header.indeterminate, false);
  assert.equal(row('c').checked, true);

  await update({searchQuery: 'Gamma'});
  assert.equal(header.checked, true);
  assert.equal(root.querySelectorAll('tbody input').length, 1);
  await click(header);
  assert.deepEqual(requests.at(-1), ['off-page', 'b', 'a']);
  assert.equal(row('c').checked, false);
  assert.equal(header.checked, false);

  await update({searchQuery: 'not present'});
  assert.equal(header.disabled, true);
  assert.equal(header.checked, false);
  assert.equal(header.indeterminate, false);
  assert.equal(root.querySelector('tbody td').colSpan, 4);
  const requestCount = requests.length;
  await click(header);
  assert.equal(requests.length, requestCount);

  await update({rows: [{id: 'e', label: 'Epsilon', group: 'West'}], searchMode: 'manual'});
  assert.equal(header.disabled, false);
  assert.equal(row('e').checked, false);
  await click(row('e'));
  assert.deepEqual(requests.at(-1), ['off-page', 'b', 'a', 'e']);
  assert.equal(header.checked, true);
  await click(header);
  assert.deepEqual(requests.at(-1), ['off-page', 'b', 'a']);
  await update({rows});
  assert.equal(row('a').checked, true);
  assert.equal(row('b').checked, true);
  assert.equal(header.indeterminate, true);
  assert.deepEqual(initialIds, ['off-page', 'b']);

  await update({selectedIds: ['off-page'], rows: [rows[2], rows[0], rows[1]], sortMode: 'manual'});
  await click(header);
  assert.deepEqual(requests.at(-1), ['off-page', 'c', 'a', 'b']);
  await update({enabled: false});
  assert.equal(root.querySelector('input[type=checkbox]'), null);
  assert.equal(root.querySelector('th[scope=rowgroup]').colSpan, 3);
}

async function verifyEligibility(root, click, update, onRequest) {
  await update({enabled: true, rows, searchQuery: '', searchMode: 'local',
    selectedIds: ['off-page', 'b', 'a'], isRowSelectable: row => row.id !== 'b'});
  const header = root.querySelector('thead input');
  const beta = () => root.querySelector('tbody input[aria-label="Mark Beta (b)"]');
  const requests = [];
  onRequest(ids => {
    requests.push(ids);
    return ids;
  });

  assert.equal(beta().checked, true);
  assert.equal(beta().disabled, true);
  assert.equal(header.checked, false);
  assert.equal(header.indeterminate, true);
  await click(beta());
  assert.deepEqual(requests, []);

  await click(header);
  assert.deepEqual(requests.at(-1), ['off-page', 'b', 'a', 'c']);
  assert.equal(header.checked, true);
  assert.equal(header.indeterminate, false);
  await click(header);
  assert.deepEqual(requests.at(-1), ['off-page', 'b']);
  assert.equal(beta().checked, true);
  assert.equal(header.checked, false);
  assert.equal(header.indeterminate, false);

  await update({searchQuery: 'Beta'});
  assert.equal(root.querySelectorAll('tbody input').length, 1);
  assert.equal(header.disabled, true);
  await click(header);
  assert.equal(requests.length, 2);

  const isRowSelectable = row => row.available;
  await update({searchQuery: '', rows: rows.map(row => ({...row, available: false})), isRowSelectable});
  assert.equal(header.disabled, true);
  assert.equal(header.indeterminate, false);
  assert.equal(root.querySelectorAll('tbody input:disabled').length, 3);
  await click(header);
  assert.equal(requests.length, 2);

  await update({rows: rows.map(row => ({...row, available: row.id === 'b'}))});
  assert.equal(beta().checked, true);
  assert.equal(beta().disabled, false);
  assert.equal(header.disabled, false);
  assert.equal(header.checked, true);

  await update({rows: rows.map(row => ({...row, available: row.id === 'a'}))});
  assert.equal(beta().checked, true);
  assert.equal(beta().disabled, true);
  assert.equal(header.checked, false);
  await click(header);
  assert.deepEqual(requests.at(-1), ['off-page', 'b', 'a']);
}

if (process.argv.includes('--client')) {
  const window = clientDocument(JSON.parse(readFileSync(0, 'utf8')));
  const root = window.document.getElementById('root');
  const existing = root.firstElementChild;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {DataTable} = await import('tesserae/solid/ui');
  const [state, setState] = createSignal({...props, selectedIds: initialIds, enabled: true});
  const update = values => setState(current => ({...current, ...values}));
  let onChange;
  function request(ids) {
    const accepted = onChange(ids);
    if (accepted !== undefined) update({selectedIds: accepted});
  }
  const dispose = hydrate(() => createComponent(DataTable, {
    ...props,
    get rows() {return state().rows;},
    get searchQuery() {return state().searchQuery;},
    get searchMode() {return state().searchMode;},
    get sortMode() {return state().sortMode;},
    get selection() {
      return state().enabled ? selection(state().selectedIds, request, state().isRowSelectable) : undefined;
    },
  }), root);
  assert.equal(root.firstElementChild, existing);
  await verifySelection(root, node => node.click(), update, callback => {onChange = callback;});
  await verifyEligibility(root, node => node.click(), update, callback => {onChange = callback;});
  dispose();
  window.close();
  console.log('Solid table selection and eligibility hydrate in place and keep hidden IDs');
} else {
  const react = await import('tesserae/react/ui');
  const solid = await import('tesserae/solid/ui');
  const {createComponent} = await import('solid-js');
  const {generateHydrationScript, renderToString} = await import('solid-js/web');
  const fixture = {...props, selection: selection(initialIds, () => {})};
  const reactDOM = new JSDOM(`<div id="root">${renderReact(h(react.DataTable, fixture))}</div>`);
  const solidHTML = renderToString(() => createComponent(solid.DataTable, fixture));
  const solidDOM = new JSDOM(solidHTML);
  const {window} = reactDOM;
  const root = window.document.getElementById('root');
  const existing = root.firstElementChild;
  assert.deepEqual(semanticTree(root.querySelector('table')), semanticTree(solidDOM.window.document.querySelector('table')));
  assert.equal(root.querySelector('thead input').hasAttribute('checked'), false);
  assert.equal(root.querySelector('tbody input[aria-label="Mark Beta (b)"]').hasAttribute('checked'), true);
  solidDOM.window.close();
  for (const [isRowSelectable, allDisabled] of [[row => row.id !== 'b', false], [() => false, true]]) {
    const ineligibleFixture = {...props, selection: selection(initialIds, () => {}, isRowSelectable)};
    const a = new JSDOM(renderReact(h(react.DataTable, ineligibleFixture)));
    const b = new JSDOM(renderToString(() => createComponent(solid.DataTable, ineligibleFixture)));
    assert.deepEqual(semanticTree(a.window.document.querySelector('table')), semanticTree(b.window.document.querySelector('table')));
    assert.equal(a.window.document.querySelector('thead input').disabled, allDisabled);
    assert.equal(a.window.document.querySelector('tbody input[aria-label="Mark Beta (b)"]:disabled').checked, true);
    a.window.close();
    b.window.close();
  }

  Object.assign(globalThis, {window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true});
  const {hydrateRoot} = await import('react-dom/client');
  const errors = [];
  let onChange, setProps, app;
  function TestTable() {
    const [state, setState] = useState({...props, selectedIds: initialIds, enabled: true});
    setProps = values => setState(current => ({...current, ...values}));
    return h(react.DataTable, {...state,
      selection: state.enabled ? selection(state.selectedIds, ids => {
        const accepted = onChange(ids);
        if (accepted !== undefined) setProps({selectedIds: accepted});
      }, state.isRowSelectable) : undefined,
    });
  }
  try {
    await act(async () => {app = hydrateRoot(root, h(TestTable), {onRecoverableError: error => errors.push(error)});});
    assert.equal(root.firstElementChild, existing);
    await verifySelection(root, node => act(async () => node.click()),
      values => act(async () => setProps(values)), callback => {onChange = callback;});
    await verifyEligibility(root, node => act(async () => node.click()),
      values => act(async () => setProps(values)), callback => {onChange = callback;});
    assert.deepEqual(errors, []);
  } finally {
    if (app) await act(async () => app.unmount());
    window.close();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
  console.log('React table selection and eligibility hydrate in place and keep hidden IDs');
  runClientProof(import.meta.url, {html: solidHTML, bootstrap: generateHydrationScript()});
}
