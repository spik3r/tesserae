import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clientDocument} from '../solid/verify-helpers.mjs';

export const refreshTabs = {id: 'refresh-tabs', value: 'overview', items: [
  {id: 'overview', label: 'Overview', content: 'Overview content'},
  {id: 'unavailable', label: 'Unavailable', content: 'Unavailable content', disabled: true},
  {id: 'details', label: 'Details', content: 'Old details'},
]};

async function verifyRefresh() {
  const window = clientDocument(JSON.parse(readFileSync(0, 'utf8')));
  const {document} = window;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {Tabs} = await import('tesserae/solid/ui');
  const root = document.getElementById('root');
  const tabs = () => [...root.querySelectorAll('[role=tab]')];
  const panels = () => [...root.querySelectorAll('[role=tabpanel]')];
  const active = () => root.querySelector('[role=tabpanel]:not([hidden])');
  const [overview, unavailable, details] = tabs();
  const [overviewPanel, unavailablePanel, detailsPanel] = panels();
  const [items, setItems] = createSignal(refreshTabs.items);
  const [value, setValue] = createSignal(refreshTabs.value);
  const dispose = hydrate(() => createComponent(Tabs, {
    ...refreshTabs, get items() {return items();}, get value() {return value();}, onValueChange: setValue,
  }), root);
  try {
    assert.equal(tabs()[2], details);
    assert.equal(panels()[2], detailsPanel);
    overview.focus();
    overview.dispatchEvent(new window.KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true}));
    assert.equal(document.activeElement, details);
    assert.equal(active(), overviewPanel);
    assert.equal(unavailable.disabled, true);

    const refreshed = items().map(item => item.id === 'details'
      ? {...item, label: 'Updated details', content: 'Fresh content'} : {...item});
    setItems(refreshed);
    assert.equal(tabs()[2], details, 'refresh retains the existing tab button');
    assert.equal(document.activeElement, details);
    assert.equal(details.textContent, 'Updated details');
    assert.equal(details.tabIndex, 0);
    assert.equal(details.getAttribute('aria-selected'), 'false');
    assert.equal(panels()[2], detailsPanel);
    assert.equal(detailsPanel.textContent, 'Fresh content');
    details.click();
    assert.equal(active(), detailsPanel);

    setItems([refreshed[2], refreshed[0], refreshed[1]]);
    assert.deepEqual(tabs(), [details, overview, unavailable]);
    assert.deepEqual(panels(), [detailsPanel, overviewPanel, unavailablePanel]);
    assert.equal(details.id, 'refresh-tabs-tab-0');
    assert.equal(detailsPanel.id, 'refresh-tabs-panel-0');
    for (const [index, tab] of tabs().entries()) {
      const panel = panels()[index];
      assert.equal(tab.getAttribute('aria-controls'), panel.id);
      assert.equal(panel.getAttribute('aria-labelledby'), tab.id);
    }

    setItems(refreshed.slice(0, 2));
    assert.deepEqual(tabs(), [overview, unavailable]);
    assert.deepEqual(panels(), [overviewPanel, unavailablePanel]);
    assert.equal(active(), overviewPanel);
    assert.deepEqual(tabs().map(tab => tab.tabIndex), [0, -1]);
    assert.equal(overview.getAttribute('aria-controls'), overviewPanel.id);
    assert.equal(overviewPanel.getAttribute('aria-labelledby'), overview.id);

    setItems([refreshed[0], {...refreshed[1], disabled: false}]);
    assert.equal(tabs()[1], unavailable);
    assert.equal(unavailable.disabled, false);
    assert.equal(active(), overviewPanel);
  } finally {
    dispose();
    window.close();
  }
  console.log('PASS: Solid Tabs hydrate, keep focus on refresh, and pair reordered tabs with their panels');
}

if (process.argv.includes('--client')) await verifyRefresh();
