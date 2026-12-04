import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createElement } from 'react';
import { renderToString as renderReact } from 'react-dom/server';
import { createComponent } from 'solid-js';
import { generateHydrationScript, renderToString as renderSolid } from 'solid-js/web';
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

function verify(api, render) {
  const { Button, LinkButton, Input, Textarea, Select, Checkbox, Switch, RadioGroup, CheckboxGroup,
    SegmentedControl, ChartFrame, EditorFrame, fieldAttributes } = api;
  const examples = [
    [Button, {variant: 'primary', busy: true, children: 'Save'}],
    [LinkButton, {href: '#more', children: 'More'}],
    [Input, {id: 'date', label: 'Date', type: 'date', required: true, description: 'Date hint', error: 'Date error',
      'aria-describedby': 'another-hint'}],
    [Input, {id: 'initial-value', label: 'Default input', defaultValue: 'preset'}],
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
  const {window} = new JSDOM(examples.map(([component, props]) => render(component, props)).join(''));
  const {document} = window;
  const date = document.querySelector('#date');
  assert.equal(date.labels[0].textContent, 'Date');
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
verify(react, (Component, props) => renderReact(createElement(Component, props)));
verify(solid, (Component, props) => renderSolid(() => createComponent(Component, props)));
console.log('Both framework UI exports render native form, button, and frame contracts.');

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
