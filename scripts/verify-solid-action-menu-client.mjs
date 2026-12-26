import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clientDocument} from '../solid/verify-helpers.mjs';

export const refreshMenu = {label: 'Actions', items: [
  {id: 'overview', label: 'Overview', onSelect() {}},
  {id: 'details', label: 'Details', onSelect() {}},
]};

async function verifyRefresh() {
  const window = clientDocument(JSON.parse(readFileSync(0, 'utf8')));
  const {document} = window;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {ActionMenu} = await import('tesserae/solid/ui');
  const root = document.getElementById('root');
  const trigger = root.querySelector('[aria-haspopup=menu]');
  const menu = root.querySelector('[role=menu]');
  const buttons = () => [...menu.querySelectorAll('[role=menuitem]')];
  const [overview, details] = buttons();
  const choices = [];
  const [items, setItems] = createSignal(refreshMenu.items.map(item => ({
    ...item, onSelect() {choices.push(`old ${item.id}`);},
  })));
  const key = (node, name) => node.dispatchEvent(new window.KeyboardEvent('keydown', {key: name, bubbles: true}));
  const dispose = hydrate(() => createComponent(ActionMenu, {...refreshMenu, get items() {return items();}}), root);
  try {
    assert.deepEqual(buttons(), [overview, details]);
    trigger.focus();
    key(trigger, 'ArrowDown');
    assert.equal(document.activeElement, overview);
    key(overview, 'ArrowDown');
    assert.equal(document.activeElement, details);

    const refreshed = items().map(item => item.id === 'details' ? {
      ...item, label: 'Updated details', disabled: true, onSelect() {choices.push('fresh details');},
    } : {...item});
    setItems(refreshed);
    assert.equal(buttons()[1], details, 'refresh retains the focused action');
    assert.equal(document.activeElement, details);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(menu.hidden, false);
    assert.equal(details.textContent, 'Updated details');
    assert.equal(details.getAttribute('aria-disabled'), 'true');
    details.click();
    assert.deepEqual(choices, []);
    assert.equal(menu.hidden, false);

    const enabled = {...refreshed[1], disabled: false};
    setItems([refreshed[0], enabled]);
    assert.equal(details.getAttribute('aria-disabled'), null);
    details.click();
    assert.deepEqual(choices, ['fresh details']);
    assert.equal(menu.hidden, true);
    assert.equal(document.activeElement, trigger);

    setItems([enabled, refreshed[0]]);
    assert.deepEqual(buttons(), [details, overview]);
    key(trigger, 'ArrowDown');
    assert.equal(document.activeElement, details);
    setItems([enabled]);
    assert.deepEqual(buttons(), [details]);
    key(details, 'Escape');
    assert.equal(menu.hidden, true);
    assert.equal(document.activeElement, trigger);

    setItems([enabled, refreshed[0]]);
    key(trigger, 'ArrowDown');
    assert.equal(document.activeElement, details);
    setItems([refreshed[0]]);
    await new Promise(resolve => window.queueMicrotask(resolve));
    assert.deepEqual(buttons().map(button => button.textContent), ['Overview']);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(menu.hidden, true);
    assert.equal(document.activeElement, trigger, 'removing the focused action returns focus to the trigger');
  } finally {
    dispose();
    window.close();
  }
  console.log('PASS: Solid ActionMenu hydrates, keeps focus on refresh, and activates the current action');
}

if (process.argv.includes('--client')) await verifyRefresh();
