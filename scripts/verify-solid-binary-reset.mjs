import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clientDocument} from '../solid/verify-helpers.mjs';

export const binaryFixtures = ['Checkbox', 'Switch'].flatMap(kind => [true, false].map(checked => {
  const id = `${kind.toLowerCase()}-${checked ? 'on' : 'off'}`;
  return {kind, id, label: id, name: id, value: `value-${id}`, checked, required: checked};
}));

async function verifyReset() {
  const window = clientDocument(JSON.parse(readFileSync(0, 'utf8')));
  const {document} = window;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate, render} = await import('solid-js/web');
  const controls = await import('tesserae/solid/ui');
  const initial = Object.fromEntries(binaryFixtures.map(({name, checked}) => [name, checked]));
  const flipped = Object.fromEntries(binaryFixtures.map(({name, checked}) => [name, !checked]));
  const selected = expected => Object.fromEntries(binaryFixtures.filter(({name}) => expected[name]).map(({name, value}) => [name, value]));
  const data = form => Object.fromEntries(new window.FormData(form));
  const [state, setState] = createSignal(initial);
  const [disabled, setDisabled] = createSignal(false);
  const requests = [];
  let accept = false;
  const fields = () => binaryFixtures.map(({kind, ...props}) => createComponent(controls[kind], {
    ...props,
    get checked() {return state()[props.name];},
    get disabled() {return disabled() && props.name === 'switch-on';},
    onCheckedChange(next) {
      requests.push([props.name, next]);
      if (accept) setState(current => ({...current, [props.name]: next}));
    },
  }));
  const server = document.querySelector('#root form');
  for (const input of server.elements) input.click();
  assert.deepEqual(data(server), selected(flipped));
  const disposeHydration = hydrate(fields, server);
  const mounted = document.querySelector('#client').appendChild(document.createElement('form'));
  const disposeMount = render(fields, mounted);
  try {
    assert.deepEqual(data(server), selected(flipped), 'hydration preserves changes made before it');
    server.reset();
    for (const form of [server, mounted]) {
      assert.deepEqual(data(form), selected(initial));
      for (const {kind, name, checked, required} of binaryFixtures) {
        const input = form.elements.namedItem(name);
        assert.equal(input.defaultChecked, checked, `${name} has its initial native default`);
        assert.equal(input.required, required);
        assert.equal(input.type, 'checkbox');
        assert.equal(input.getAttribute('role'), kind === 'Switch' ? 'switch' : null);
      }
    }

    setState(flipped);
    for (const form of [server, mounted]) {
      assert.deepEqual(data(form), selected(flipped));
      form.reset();
      assert.deepEqual(data(form), selected(initial));
    }
    assert.deepEqual(state(), flipped);
    assert.deepEqual(requests, []);

    setState(initial);
    setDisabled(true);
    assert.deepEqual(data(server), selected({...initial, 'switch-on': false}));
    server.elements.namedItem('switch-on').click();
    assert.deepEqual(requests, []);
    setDisabled(false);
    server.elements.namedItem('checkbox-on').click();
    assert.deepEqual(requests, [['checkbox-on', false]]);
    assert.deepEqual(data(server), selected(initial));
    accept = true;
    server.elements.namedItem('switch-off').click();
    assert.deepEqual(requests.at(-1), ['switch-off', true]);
    assert.deepEqual(data(server), selected({...initial, 'switch-off': true}));
  } finally {
    disposeMount();
    disposeHydration();
    window.close();
  }
  console.log('Solid Checkbox and Switch preserve pre-hydration edits and native reset defaults after mount and hydration.');
}

if (process.argv.includes('--client')) await verifyReset();
