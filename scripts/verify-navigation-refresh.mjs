import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clientDocument, documentFor} from '../solid/verify-helpers.mjs';

const items = [
  {label: 'Overview', href: '#overview'},
  {label: 'Details', href: '#details'},
  {label: 'Overview mirror', href: '#overview'},
];
const group = {label: 'Work', items};
const repeatedGroup = {label: 'Work', items: [{label: 'Activity', href: '#activity'}]};
const catalog = {label: 'Catalog', href: '#catalog'};
const catalogGroup = {label: 'Catalog group', items: [{label: 'Browse', href: '#browse'}]};

export function navigationFixture(grouped) {
  return grouped ? {label: 'Workspace', groups: [group, repeatedGroup]} : {label: 'Workspace', items};
}

function assertSameNodes(actual, expected) {
  assert.equal(actual.length, expected.length);
  assert.ok(actual.every((node, index) => node === expected[index]));
}

async function verifyRefresh(root, update, grouped) {
  const details = () => root.querySelector('a[href="#details"]');
  const overviews = () => [...root.querySelectorAll('a[href="#overview"]')];
  const workGroups = () => [...root.querySelectorAll('ul[aria-label="Work"]')];
  const link = details();
  const originalOverviews = overviews();
  const originalGroups = workGroups();
  assert.deepEqual(originalOverviews.map(item => item.textContent), ['Overview', 'Overview mirror']);
  assert.equal(originalGroups.length, grouped ? 2 : 0);
  link.focus();
  const fresh = items.map(item => item.href === '#details'
    ? {...item, label: 'Updated details', current: 'location'} : {...item});
  const refresh = next => grouped ? {
    label: 'Workspace', groups: [catalogGroup, {...group, items: next}, {...repeatedGroup}],
  } : {label: 'Workspace', items: next};
  await update(refresh([catalog, ...fresh]));
  assert.ok(details() === link, 'insertion keeps the original link');
  assert.ok(root.ownerDocument.activeElement === link, 'insertion keeps focus on the original link');
  assert.equal(link.textContent, 'Updated details');
  assert.equal(link.getAttribute('aria-current'), 'location');
  assert.equal(link.getAttribute('href'), '#details');
  assertSameNodes(overviews(), originalOverviews);
  assertSameNodes(workGroups(), originalGroups);
  assert.deepEqual([...root.querySelectorAll('a')].map(item => item.textContent),
    [...(grouped ? ['Browse'] : []), 'Catalog', 'Overview', 'Updated details', 'Overview mirror', ...(grouped ? ['Activity'] : [])]);

  await update(refresh([fresh[1], fresh[0], fresh[2]]));
  assert.ok(details() === link);
  assert.ok(root.querySelectorAll('ul')[grouped ? 1 : 0].querySelector('a') === link);
  await update(refresh([fresh[0], fresh[2]]));
  assert.equal(link.isConnected, false);
  assertSameNodes(overviews(), originalOverviews);
}

export async function verifyReactNavigation(html, grouped, Navigation) {
  const document = documentFor(`<div id="root">${html}</div>`);
  const window = document.defaultView;
  const root = document.getElementById('root');
  const link = root.querySelector('a[href="#details"]');
  const {act, createElement, useState} = await import('react');
  Object.assign(globalThis, {document, window, IS_REACT_ACT_ENVIRONMENT: true});
  const {hydrateRoot} = await import('react-dom/client');
  let app, setProps;
  const errors = [];
  function App() {
    const [props, set] = useState(navigationFixture(grouped));
    setProps = set;
    return createElement(Navigation, props);
  }
  try {
    await act(async () => {app = hydrateRoot(root, createElement(App), {onRecoverableError: error => errors.push(error)});});
    assert.ok(root.querySelector('a[href="#details"]') === link);
    await verifyRefresh(root, props => act(async () => setProps(props)), grouped);
    assert.deepEqual(errors, []);
  } finally {
    if (app) await act(async () => app.unmount());
    window.close();
    delete globalThis.document;
    delete globalThis.window;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
}

if (process.argv.includes('--client')) {
  const payload = JSON.parse(readFileSync(0, 'utf8'));
  const window = clientDocument(payload);
  const root = window.document.getElementById('root');
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {Navigation} = await import('tesserae/solid/ui');
  const link = root.querySelector('a[href="#details"]');
  const [props, setProps] = createSignal(navigationFixture(payload.grouped));
  const dispose = hydrate(() => createComponent(Navigation, {
    get label() {return props().label;},
    get items() {return props().items;},
    get groups() {return props().groups;},
  }), root);
  try {
    assert.ok(root.querySelector('a[href="#details"]') === link);
    await verifyRefresh(root, setProps, payload.grouped);
  } finally {
    dispose();
    window.close();
  }
  console.log(`Solid ${payload.grouped ? 'grouped' : 'flat'} navigation keeps its focused destination on insert`);
}
