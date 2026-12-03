import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clientDocument } from '../solid/verify-helpers.mjs';

const payload = JSON.parse(readFileSync(0, 'utf8'));
const window = clientDocument(payload);
const { createComponent } = await import('solid-js');
const { hydrate, render } = await import('solid-js/web');
const { Input, Textarea } = await import('tesserae/solid/ui');

const fields = () => [
  createComponent(Input, {id: 'initial-value', label: 'Default input', defaultValue: 'preset'}),
  createComponent(Textarea, {id: 'initial-notes', label: 'Default textarea', defaultValue: '\nA < B'}),
];
const serverForm = window.document.querySelector('#root form');
const mountedForm = window.document.querySelector('#client').appendChild(window.document.createElement('form'));

function verifyReset(form) {
  const [input, notes] = form.elements;
  assert.equal(input.defaultValue, 'preset');
  assert.equal(notes.defaultValue, '\nA < B');
  input.value = 'new input';
  notes.value = 'new notes';
  form.reset();
  assert.equal(input.value, 'preset');
  assert.equal(notes.value, '\nA < B');
}

serverForm.querySelector('textarea').value = 'draft before hydration';
const disposeHydration = hydrate(fields, serverForm);
assert.equal(serverForm.querySelector('textarea').value, 'draft before hydration');
const disposeMount = render(fields, mountedForm);
verifyReset(serverForm);
verifyReset(mountedForm);
disposeMount();
disposeHydration();
window.close();
console.log('Solid controls retain a pre-hydration draft and reset native defaults after hydration and client mount.');
