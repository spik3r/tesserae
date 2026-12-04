import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clientDocument } from '../solid/verify-helpers.mjs';

const payload = JSON.parse(readFileSync(0, 'utf8'));
const window = clientDocument(payload);
const { createComponent, createSignal } = await import('solid-js');
const { hydrate, render } = await import('solid-js/web');
const { Input, Textarea } = await import('tesserae/solid/ui');

const [controlled, setControlled] = createSignal({title: 'initial', notes: '\nInitial\nnotes'});
const [defaults, setDefaults] = createSignal({title: 'preset', notes: '\nA < B'});
const fields = () => [
  createComponent(Input, {id: 'initial-value', label: 'Default input', get defaultValue() {return defaults().title;}}),
  createComponent(Textarea, {id: 'initial-notes', label: 'Default textarea', get defaultValue() {return defaults().notes;}}),
  createComponent(Input, {id: 'controlled-value', name: 'title', label: 'Controlled input', get value() {return controlled().title;}}),
  createComponent(Textarea, {id: 'controlled-notes', name: 'notes', label: 'Controlled textarea', get value() {return controlled().notes;}}),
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

function verifyControlledReset(form, expected) {
  const {title, notes} = form.elements;
  assert.deepEqual([title.value, notes.value], [expected.title, expected.notes]);
  assert.equal(title.defaultValue, expected.title, 'input uses the latest controlled value as its reset default');
  assert.equal(notes.defaultValue, expected.notes, 'textarea uses the latest controlled value as its reset default');
  title.value = 'uncommitted input';
  notes.value = 'uncommitted notes';
  form.reset();
  assert.deepEqual([title.value, notes.value], [expected.title, expected.notes]);
  assert.deepEqual(Object.fromEntries(new window.FormData(form)), expected);
}

serverForm.querySelector('#initial-value').value = 'input draft before hydration';
serverForm.querySelector('textarea').value = 'draft before hydration';
const disposeHydration = hydrate(fields, serverForm);
assert.equal(serverForm.querySelector('#initial-value').value, 'input draft before hydration');
assert.equal(serverForm.querySelector('textarea').value, 'draft before hydration');
const disposeMount = render(fields, mountedForm);
for (const form of [serverForm, mountedForm]) verifyControlledReset(form, controlled());
setDefaults({title: 'new ignored default', notes: 'new ignored notes'});
const committed = {title: 'committed', notes: '\nCommitted\nnotes'};
setControlled(committed);
for (const form of [serverForm, mountedForm]) {
  verifyControlledReset(form, committed);
  verifyReset(form);
}
disposeMount();
disposeHydration();
window.close();
console.log('Solid controls preserve pre-hydration drafts and reset to initial defaults or current controlled values.');
