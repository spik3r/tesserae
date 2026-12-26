import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clientDocument} from '../solid/verify-helpers.mjs';

const options = [
  {value: 'a', label: 'Alpha'},
  {value: 'b', label: 'Beta'},
  {value: 'c', label: 'Gamma'},
  {value: 'c', label: 'Gamma mirror'},
];

export function choiceFixture(kind) {
  const multiple = kind === 'CheckboxGroup';
  return {name: 'scope', legend: 'Choose scope', options, value: multiple ? ['a'] : 'a', required: !multiple, onValueChange() {}};
}

async function verifyRefresh() {
  const payload = JSON.parse(readFileSync(0, 'utf8'));
  const window = clientDocument(payload);
  const {document} = window;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate, render} = await import('solid-js/web');
  const controls = await import('tesserae/solid/ui');
  const form = document.querySelector('#root form');
  const fixture = choiceFixture(payload.kind);
  const multiple = payload.kind === 'CheckboxGroup';
  const [currentOptions, setOptions] = createSignal(fixture.options);
  const [value, setValue] = createSignal(fixture.value);
  const [required, setRequired] = createSignal(fixture.required);
  const inputs = () => [...form.querySelectorAll('input')];
  const data = (target = form) => new window.FormData(target).getAll('scope');
  const [alpha, beta, gamma, mirror] = inputs();
  const requests = [];
  let accept = false;
  let removeRequested = false;
  const component = () => createComponent(controls[payload.kind], {
    ...fixture, get options() {return currentOptions();}, get value() {return value();}, get required() {return required();},
    onValueChange(next) {
      requests.push(next);
      if (removeRequested) setOptions(currentOptions().filter(option => option.value !== 'c'));
      else if (accept) setValue(next);
    },
  });
  beta.click();
  if (multiple) alpha.click();
  assert.deepEqual(data(), ['b']);
  const dispose = hydrate(component, form);
  const mounted = document.querySelector('#client').appendChild(document.createElement('form'));
  const disposeMount = render(component, mounted);
  try {
    assert.ok(inputs()[0] === alpha);
    assert.deepEqual(data(), ['b'], 'hydration keeps the pre-hydration selection');
    form.reset();
    assert.equal(alpha.checked, true);
    assert.equal(alpha.required, !multiple);
    assert.deepEqual(data(), ['a']);
    assert.deepEqual(data(mounted), ['a']);

    setValue(multiple ? ['b'] : 'b');
    setOptions(currentOptions().map(option => ({...option})));
    for (const target of [form, mounted]) {
      assert.deepEqual(data(target), ['b']);
      target.reset();
      assert.deepEqual(data(target), ['a'], 'native reset restores the initial option');
    }
    assert.deepEqual(value(), multiple ? ['b'] : 'b');
    assert.deepEqual(requests, []);
    setValue(multiple ? ['d'] : 'd');
    setOptions([...currentOptions(), {value: 'd', label: 'New option'}]);
    for (const target of [form, mounted]) {
      assert.equal(target.querySelector('input[value=d]').defaultChecked, true);
      assert.equal(target.querySelector('input[value=a]').defaultChecked, true);
      assert.deepEqual(data(target), ['d']);
    }
    setOptions(fixture.options);
    setValue(fixture.value);
    alpha.focus();

    const fresh = options.map(option => ({
      ...option, label: option.value === 'a' ? 'Updated Alpha' : option.label, disabled: option.value === 'b',
    }));
    setOptions(fresh);
    assert.ok(inputs()[0] === alpha, 'refresh keeps the existing choice input');
    assert.ok(document.activeElement === alpha, 'refresh keeps focus on the chosen input');
    assert.equal(alpha.labels[0].textContent, 'Updated Alpha');
    assert.equal(beta.disabled, true);
    assert.ok(inputs()[1] === beta);
    assert.ok(inputs()[2] === gamma && inputs()[3] === mirror);
    assert.deepEqual(inputs().slice(2).map(input => input.labels[0].textContent), ['Gamma', 'Gamma mirror']);
    assert.deepEqual(data(), ['a']);
    setRequired(false);
    assert.equal(alpha.required, false);

    setOptions(fresh.map(option => option.value === 'b' ? {...option, disabled: false} : option));
    assert.equal(beta.disabled, false);
    const activate = () => (multiple ? alpha : beta).click();
    activate();
    assert.deepEqual(requests, [multiple ? [] : 'b']);
    assert.deepEqual(data(), ['a'], 'rejected changes retain the host value');
    accept = true;
    activate();
    assert.deepEqual(requests, multiple ? [[], []] : ['b', 'b']);
    assert.deepEqual(data(), multiple ? [] : ['b']);

    setOptions(currentOptions().slice(0, 3));
    assert.ok(inputs()[2] === gamma);
    assert.equal(mirror.isConnected, false);
    assert.deepEqual(data(), multiple ? [] : ['b']);

    // A host can reject an unavailable choice by removing it immediately.
    removeRequested = true;
    const errors = [];
    window.addEventListener('error', event => errors.push(event.message));
    for (const target of [form, mounted]) {
      setOptions(fixture.options.slice(0, 3));
      target.querySelector('input[value=c]').click();
      assert.deepEqual(errors, []);
      assert.equal(target.querySelector('input[value=c]'), null);
      assert.deepEqual(data(target), multiple ? [] : ['b'], 'remaining inputs reflect the host selection');
    }
  } finally {
    disposeMount();
    dispose();
    window.close();
  }
  console.log(`Solid ${payload.kind} preserves choice refresh and native reset behavior in mounted and hydrated forms`);
}

if (process.argv.includes('--client')) await verifyRefresh();
