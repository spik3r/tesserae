import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clientDocument, documentFor} from '../solid/verify-helpers.mjs';

const options = [
  {value: 'locked', label: 'Unavailable', disabled: true},
  {value: 'a', label: 'Alpha'},
  {value: 'b', label: 'Beta'},
  {value: 'g', label: 'Gamma'},
];
export const selectFixture = {
  id: 'choice', name: 'choice', label: 'Choose item', value: 'b', options, required: true, onValueChange() {},
};

function draft(form) {
  const select = form.querySelector('select');
  assert.equal(select.value, 'b');
  assert.equal(select.options[2].defaultSelected, true);
  assert.equal(select.options[2].hasAttribute('defaultselected'), false);
  select.value = 'g';
}

async function verifyReset(form, update, change, requests, acceptChanges, hydrated) {
  const view = form.ownerDocument.defaultView;
  const select = form.querySelector('select');
  const data = () => new view.FormData(form).get('choice');
  const defaults = () => [...select.options].filter(option => option.defaultSelected).map(option => option.value);
  assert.equal(select.required, true);
  assert.equal(select.options[0].disabled, true);
  assert.equal(form.querySelector('label').htmlFor, select.id);
  assert.equal(form.querySelector('label').textContent, 'Choose item');
  assert.equal(select.getAttribute('role'), null);
  assert.equal(data(), hydrated ? 'g' : 'b');
  assert.deepEqual(defaults(), ['b'], 'mounted and hydrated selects share the native reset default');
  form.reset();
  assert.equal(data(), 'b');

  await update({value: 'a'});
  assert.equal(data(), 'a');
  const refreshed = [options[0], options[3], options[1], options[2]].map(option => ({...option}));
  await update({options: refreshed});
  assert.equal(data(), 'a', 'reordering options preserves the controlled value');
  assert.deepEqual(defaults(), ['b']);
  form.reset();
  assert.equal(data(), 'b', 'native reset restores the initial value after refresh and reorder');
  assert.deepEqual(requests, []);

  await change('g');
  assert.deepEqual(requests, ['g']);
  assert.equal(data(), 'a', 'rejected events restore the host value');
  acceptChanges();
  await change('g');
  assert.deepEqual(requests, ['g', 'g']);
  assert.equal(data(), 'g');

  await update({value: 'a', options: refreshed.filter(option => option.value !== 'b')});
  assert.equal(data(), 'a');
  assert.deepEqual(defaults(), []);
  form.reset();
  assert.equal(data(), 'g', 'an absent initial option uses the native first enabled option');
  await update({disabled: true});
  assert.equal(data(), null);
}

function changeEvent(form, value) {
  const select = form.querySelector('select');
  select.value = value;
  select.dispatchEvent(new form.ownerDocument.defaultView.Event('change', {bubbles: true}));
}

export async function verifyReactSelectReset(html, Select) {
  const document = documentFor(`<form id="server">${html}</form><form id="client"></form>`);
  const window = document.defaultView;
  Object.assign(globalThis, {window, document, IS_REACT_ACT_ENVIRONMENT: true});
  const {act, createElement, useState} = await import('react');
  const {createRoot, hydrateRoot} = await import('react-dom/client');
  try {
    for (const hydrated of [false, true]) {
      const form = document.getElementById(hydrated ? 'server' : 'client');
      if (hydrated) draft(form);
      let setProps, app;
      let accept = false;
      const requests = [];
      const recoveries = [];
      function Host() {
        const [props, set] = useState(selectFixture);
        setProps = set;
        return createElement(Select, {...props, onValueChange(value) {
          requests.push(value);
          if (accept) set(current => ({...current, value}));
        }});
      }
      try {
        await act(async () => {
          if (hydrated) app = hydrateRoot(form, createElement(Host), {onRecoverableError: error => recoveries.push(error)});
          else {
            app = createRoot(form);
            app.render(createElement(Host));
          }
        });
        await verifyReset(form, props => act(async () => setProps(current => ({...current, ...props}))),
          value => act(async () => changeEvent(form, value)), requests, () => {accept = true;}, hydrated);
        assert.deepEqual(recoveries, []);
      } finally {
        if (app) await act(async () => app.unmount());
      }
    }
  } finally {
    window.close();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
  console.log('React Select preserves native reset behavior in mounted and hydrated forms');
}

if (process.argv.includes('--client')) {
  const window = clientDocument(JSON.parse(readFileSync(0, 'utf8')));
  const {document} = window;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate, render} = await import('solid-js/web');
  const {Select} = await import('tesserae/solid/ui');
  const server = document.querySelector('#root form');
  const client = document.getElementById('client').appendChild(document.createElement('form'));
  try {
    for (const [form, hydrateForm] of [[client, render], [server, hydrate]]) {
      const hydrated = form === server;
      if (hydrated) draft(form);
      const [props, setProps] = createSignal(selectFixture);
      const update = next => setProps(current => ({...current, ...next}));
      const requests = [];
      let accept = false;
      const dispose = hydrateForm(() => createComponent(Select, {
        ...selectFixture, get value() {return props().value;}, get options() {return props().options;},
        get disabled() {return props().disabled;},
        onValueChange(value) {
          requests.push(value);
          if (accept) update({value});
        },
      }), form);
      try {
        await verifyReset(form, update, value => changeEvent(form, value), requests, () => {accept = true;}, hydrated);
      } finally {
        dispose();
      }
    }
  } finally {
    window.close();
  }
  console.log('Solid Select preserves native reset behavior in mounted and hydrated forms');
}
