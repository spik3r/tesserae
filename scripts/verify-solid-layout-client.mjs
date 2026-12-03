import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clientDocument } from '../solid/verify-helpers.mjs';

export function interactiveLayout(node, {AppShell, SplitPane}, options, resize) {
  return node(AppShell, {
    get theme() { return options().theme; },
    get mode() { return options().mode; },
    get density() { return options().density; },
    get lang() { return options().lang; },
    get dir() { return options().dir; },
    get children() {
      return node(SplitPane, {secondary: 'Notes', children: 'Evidence', get resize() { return resize(); }});
    },
  });
}

async function verifyClient() {
  const payload = JSON.parse(readFileSync(0, 'utf8'));
  const window = clientDocument(payload);
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const components = await import('../solid/ui-layout.client.js');
  const root = document.getElementById('root');
  const shell = root.querySelector('.ts-app-shell');
  const range = shell.querySelector('input[type=range]');
  const pane = shell.querySelector('.ts-split-pane');
  const [options, setOptions] = createSignal(payload.options);
  const [width, setWidth] = createSignal(40);
  const resize = () => ({label: 'Primary pane width', value: width(), onChange(next) { if (next !== 41) setWidth(next); }});
  const dispose = hydrate(() => interactiveLayout(createComponent, components, options, resize), root);
  assert.equal(root.firstElementChild, shell);
  assert.equal(shell.querySelector('input[type=range]'), range);
  const attributes = ['data-theme', 'data-mode', 'data-density', 'lang', 'dir'];
  assert.deepEqual(attributes.map(name => shell.getAttribute(name)), ['sand', 'dark', 'compact', 'ar', 'rtl']);
  setOptions({theme: 'slate', mode: 'light', density: 'comfortable', lang: 'en', dir: 'ltr'});
  assert.deepEqual(attributes.map(name => shell.getAttribute(name)), ['slate', 'light', 'comfortable', 'en', 'ltr']);
  setOptions({});
  assert.ok(attributes.every(name => !shell.hasAttribute(name)));

  range.valueAsNumber = 41;
  range.dispatchEvent(new window.Event('input', {bubbles: true}));
  assert.equal(range.valueAsNumber, 40);
  assert.equal(pane.style.getPropertyValue('--ts-split-primary'), '40fr');
  range.valueAsNumber = 42;
  range.dispatchEvent(new window.Event('input', {bubbles: true}));
  assert.equal(range.valueAsNumber, 42);
  assert.equal(pane.style.getPropertyValue('--ts-split-primary'), '42fr');
  dispose();
  window.close();
  console.log('Solid layout hydration preserves shell and input while applying theme changes and accepted resize values');
}

if (process.argv[2] === '--client') await verifyClient();
