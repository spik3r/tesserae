import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createElement } from 'react';
import { renderToString as renderReact } from 'react-dom/server';
import { createComponent } from 'solid-js';
import { generateHydrationScript, renderToString as renderSolid, ssrElement } from 'solid-js/web';
import * as react from 'tesserae/react/ui';
import * as solid from 'tesserae/solid/ui';
import { runClientProof } from '../solid/verify-helpers.mjs';
import { selectFixture, verifyReactSelectReset } from './verify-select-reset.mjs';
import { binaryFixtures } from './verify-solid-binary-reset.mjs';
import { choiceFixture } from './verify-solid-choice-refresh.mjs';

const options = [{value: 'north', label: 'North'}, {value: 'south', label: 'South'}, {
  value: 'west', label: 'West', disabled: true,
}];
const ignore = () => {};

function verify(api, render, customControl) {
  const { Button, LinkButton, Input, Textarea, Select, Checkbox, Switch, RadioGroup, CheckboxGroup,
    SegmentedControl, ChartFrame, EditorFrame, Field, fieldAttributes, customFieldAttributes } = api;
  const examples = [
    [Button, {variant: 'primary', busy: true, children: 'Save'}],
    [LinkButton, {href: '#more', children: 'More'}],
    [Input, {id: 'date', label: 'Date', type: 'date', required: true, description: 'Date hint', error: 'Date error',
      'aria-describedby': 'another-hint'}],
    [Input, {id: 'initial-value', label: 'Default input', defaultValue: 'preset'}],
    [Field, {id: 'editor', custom: true, label: 'Workflow title', description: 'Editor hint', error: 'Editor error',
      get children() { return customControl(customFieldAttributes('editor', 'Editor hint', 'Editor error', 'another-hint')); }}],
    [Field, {id: 'secondary', custom: true, label: 'Secondary editor',
      get children() { return customControl({...customFieldAttributes('secondary', undefined, undefined, undefined, false), 'aria-disabled': 'true'}); }}],
    [Textarea, {id: 'notes', label: 'Notes', value: 'A < B', readOnly: true}],
    [Textarea, {id: 'initial-notes', label: 'Default textarea', defaultValue: '\nA < B'}],
    [Select, {id: 'zone', label: 'Zone', value: 'south', options, onValueChange: ignore}],
    [Checkbox, {id: 'ack', label: 'Reviewed', checked: true, onCheckedChange: ignore}],
    [Switch, {id: 'mode', label: 'Display details', checked: false, onCheckedChange: ignore}],
    [RadioGroup, {name: 'layout', legend: 'Layout', value: 'north', options, onValueChange: ignore}],
    [CheckboxGroup, {name: 'filter', legend: 'Filters', value: ['south', 'north'], options, onValueChange: ignore}],
    [SegmentedControl, {name: 'period', legend: 'Period', value: 'south', options, onValueChange: ignore}],
    [ChartFrame, {title: 'Fictional chart', children: 'Demo plot', alternative: 'Data alternative'}],
    [EditorFrame, {label: 'Notes editor', children: 'Editor slot', diagnostics: 'Line 1'}],
  ];
  assert.deepEqual(fieldAttributes('date', 'x', 'y', 'another-hint'), {
    id: 'date', 'aria-describedby': 'another-hint date-description date-error', 'aria-invalid': true,
  });
  assert.deepEqual(customFieldAttributes('editor', 'x', 'y', 'another-hint', false), {
    id: 'editor', 'aria-describedby': 'another-hint editor-description editor-error', 'aria-invalid': true,
    'aria-labelledby': 'editor-label',
  });
  assert.deepEqual(customFieldAttributes('secondary', undefined, undefined, undefined, 'grammar'), {
    id: 'secondary', 'aria-describedby': undefined, 'aria-invalid': 'grammar', 'aria-labelledby': 'secondary-label',
  });
  assert.throws(() => customFieldAttributes('with whitespace'), /field id/u);
  const {window} = new JSDOM(examples.map(([component, props]) => render(component, props)).join(''));
  const {document} = window;
  const date = document.querySelector('#date');
  assert.equal(date.labels[0].textContent, 'Date');
  assert.equal(date.labels[0].id, '');
  assert.equal(date.hasAttribute('aria-labelledby'), false);
  for (const [id, label] of [['editor', 'Workflow title'], ['secondary', 'Secondary editor']]) {
    const widget = document.getElementById(id);
    const visible = document.getElementById(widget.getAttribute('aria-labelledby'));
    assert.equal(visible.id, `${id}-label`);
    assert.equal(visible.textContent, label);
    assert.equal(visible.localName, 'span');
    assert.equal(visible.className, 'ts-field-label');
    assert.equal(widget.previousElementSibling, visible);
    assert.equal(widget.closest('.ts-field').querySelector('label'), null);
  }
  const editor = document.getElementById('editor');
  assert.equal(editor.getAttribute('aria-describedby'), 'another-hint editor-description editor-error');
  assert.equal(editor.getAttribute('aria-invalid'), 'true');
  assert.equal(document.getElementById('editor-description').textContent, 'Editor hint');
  assert.equal(document.getElementById('editor-error').textContent, 'Editor error');
  const secondary = document.getElementById('secondary');
  assert.equal(secondary.hasAttribute('aria-describedby'), false);
  assert.equal(secondary.getAttribute('aria-invalid'), 'false');
  assert.equal(secondary.getAttribute('aria-disabled'), 'true');
  const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(date.required, true);
  assert.equal(date.getAttribute('aria-describedby'), 'another-hint date-description date-error');
  assert.equal(date.getAttribute('aria-invalid'), 'true');
  assert.equal(document.querySelector('#date-error').textContent, 'Date error');
  assert.equal(document.querySelector('#initial-value').value, 'preset');
  assert.equal(document.querySelector('#initial-value').defaultValue, 'preset');
  assert.equal(document.querySelector('#notes').value, 'A < B');
  assert.equal(document.querySelector('#initial-notes').value, '\nA < B');
  assert.equal(document.querySelector('#initial-notes').defaultValue, '\nA < B');
  assert.equal(document.querySelector('#zone').value, 'south');
  assert.equal(document.querySelector('#zone option:last-child').disabled, true);
  assert.equal(document.querySelector('#ack').checked, true);
  assert.equal(document.querySelector('#mode').getAttribute('role'), 'switch');
  for (const [name, values] of [['layout', ['north']], ['filter', ['north', 'south']], ['period', ['south']]]) {
    assert.deepEqual([...document.querySelectorAll(`input[name="${name}"]:checked`)].map(input => input.value), values);
  }
  assert.equal(document.querySelector('button').type, 'button');
  assert.equal(document.querySelector('button').disabled, true);
  assert.equal(document.querySelector('button').getAttribute('aria-busy'), 'true');
  assert.equal(document.querySelector('a').getAttribute('href'), '#more');
  assert.equal(document.querySelector('figcaption').textContent, 'Fictional chart');
  assert.match(document.querySelector('.ts-chart-frame').textContent, /Demo plotData alternative/u);
  assert.equal(document.querySelector('.ts-editor-frame').getAttribute('aria-label'), 'Notes editor');
  window.close();
}
verify(react, (Component, props) => renderReact(createElement(Component, props)),
  attrs => createElement('div', {role: 'textbox', ...attrs}));
verify(solid, (Component, props) => renderSolid(() => createComponent(Component, props)),
  attrs => ssrElement('div', {role: 'textbox', ...attrs}, undefined, false));
console.log('Both framework UI exports render native form, button, and frame contracts.');

// Opt-in custom labels also need to survive actual client hydration and label updates.
const customReact = label => createElement(react.Field, {id: 'hydrated-editor', custom: true, label, description: 'Help'},
  createElement('div', {role: 'textbox', ...react.customFieldAttributes('hydrated-editor', 'Help')}));
const customDom = new JSDOM(`<div id="root">${renderReact(customReact('Editor'))}</div>`);
const rootNode = customDom.window.document.getElementById('root');
const oldLabel = rootNode.querySelector('#hydrated-editor-label');
const oldWidget = rootNode.querySelector('#hydrated-editor');
Object.assign(globalThis, {window: customDom.window, document: customDom.window.document, IS_REACT_ACT_ENVIRONMENT: true});
const {act} = await import('react');
const {hydrateRoot} = await import('react-dom/client');
const errors = [];
let customRoot;
try {
  await act(async () => { customRoot = hydrateRoot(rootNode, customReact('Editor'), {onRecoverableError: error => errors.push(error)}); });
  assert.equal(oldWidget.getAttribute('aria-labelledby'), oldLabel.id);
  await act(async () => { customRoot.render(customReact('Updated editor')); });
  assert.equal(rootNode.querySelector('#hydrated-editor-label'), oldLabel);
  assert.equal(rootNode.querySelector('#hydrated-editor'), oldWidget);
  assert.equal(oldLabel.textContent, 'Updated editor');
  assert.equal(oldWidget.getAttribute('aria-labelledby'), oldLabel.id);
  assert.equal(oldWidget.getAttribute('aria-describedby'), 'hydrated-editor-description');
  assert.deepEqual(errors, []);
} finally {
  if (customRoot) await act(async () => { customRoot.unmount(); });
  customDom.window.close();
  delete globalThis.window;
  delete globalThis.document;
  delete globalThis.IS_REACT_ACT_ENVIRONMENT;
}

await verifyReactSelectReset(renderReact(createElement(react.Select, selectFixture)), react.Select);
runClientProof(new URL('./verify-select-reset.mjs', import.meta.url).href, {
  html: `<form>${renderSolid(() => createComponent(solid.Select, selectFixture))}</form>`,
  bootstrap: generateHydrationScript(),
});

const defaults = renderSolid(() => [
  createComponent(solid.Input, {id: 'initial-value', label: 'Default input', defaultValue: 'preset'}),
  createComponent(solid.Textarea, {id: 'initial-notes', label: 'Default textarea', defaultValue: '\nA < B'}),
  createComponent(solid.Input, {id: 'controlled-value', name: 'title', label: 'Controlled input', value: 'initial'}),
  createComponent(solid.Textarea, {id: 'controlled-notes', name: 'notes', label: 'Controlled textarea', value: '\nInitial\nnotes'}),
  createComponent(solid.Field, {id: 'custom-editor', custom: true, label: 'Custom editor', description: 'Editor hint',
    get children() { return ssrElement('div', {role: 'textbox', ...solid.customFieldAttributes('custom-editor', 'Editor hint')}, undefined, true); }}),
]);
runClientProof(new URL('./verify-solid-controls-client.mjs', import.meta.url), {
  html: `<form>${defaults}</form>`, bootstrap: generateHydrationScript(),
});

const binaryDefaults = renderSolid(() => binaryFixtures.map(({kind, ...props}) => createComponent(solid[kind], props)));
runClientProof(new URL('./verify-solid-binary-reset.mjs', import.meta.url).href, {
  html: `<form>${binaryDefaults}</form>`, bootstrap: generateHydrationScript(),
});

for (const kind of ['RadioGroup', 'CheckboxGroup', 'SegmentedControl']) {
  const html = renderSolid(() => createComponent(solid[kind], choiceFixture(kind)));
  runClientProof(new URL('./verify-solid-choice-refresh.mjs', import.meta.url).href, {
    kind, html: `<form>${html}</form>`, bootstrap: generateHydrationScript(),
  });
}
