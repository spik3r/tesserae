import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createElement} from 'react';
import {renderToString as renderReact} from 'react-dom/server';
import {createComponent} from 'solid-js';
import {generateHydrationScript, renderToString as renderSolid} from 'solid-js/web';
import {runClientProof} from '../solid/verify-helpers.mjs';
import {refreshMenu} from './verify-solid-action-menu-client.mjs';
import {refreshTabs} from './verify-solid-tabs-client.mjs';

const frameworks = [
  ['React', await import('tesserae/react/ui'), (component, props) => renderReact(createElement(component, props))],
  ['Solid', await import('tesserae/solid/ui'), (component, props) => renderSolid(() => createComponent(component, props))],
];

for (const [name, ui, render] of frameworks) {
  const parse = (component, props) => {
    const html = render(component, props);
    assert.equal(render(component, props), html, 'identical server input repeats');
    return JSDOM.fragment(html).firstElementChild;
  };

  const modal = {open: true, title: 'Review <draft> & notes', children: 'Fictional content'};
  const dialog = parse(ui.Dialog, modal);
  assert.equal(dialog.tagName, 'DIALOG');
  assert.equal(dialog.hasAttribute('open'), false, 'native modality starts on mount');
  assert.equal(dialog.querySelector('h2').textContent, modal.title);
  assert.equal(dialog.getAttribute('aria-labelledby'), dialog.querySelector('h2').id);
  assert.ok(dialog.querySelector('h2').id);
  assert.equal(dialog.querySelector('draft'), null);
  assert.equal(dialog.querySelector('button').type, 'button');
  assert.equal(dialog.querySelector('button').textContent, 'Close');
  const drawer = parse(ui.Drawer, {...modal, side:'start', closeLabel:'Dismiss'});
  assert.equal(drawer.getAttribute('data-side'), 'start');
  assert.equal(drawer.querySelector('button').textContent, 'Dismiss');

  const menu = parse(ui.ActionMenu, {label:'Review actions', items:[
    {id:'enabled', label:'Archive', onSelect() {}},
    {id:'disabled', label:'Delete', disabled:true, onSelect() {}},
  ]});
  const menuTrigger = menu.querySelector('[aria-haspopup=menu]');
  const menuList = menu.querySelector('[role=menu]');
  assert.equal(menuTrigger.getAttribute('aria-expanded'), 'false');
  assert.equal(menuTrigger.getAttribute('aria-controls'), menuList.id);
  assert.equal(menuList.getAttribute('aria-labelledby'), menuTrigger.id);
  assert.equal(menuList.hidden, true);
  assert.equal(menuList.querySelector('[aria-disabled=true]').tabIndex, -1);

  const popover = parse(ui.Popover, {id:'filters', label:'Filter settings', children:'Filter text'});
  assert.equal(popover.querySelector('button').getAttribute('popovertarget'), 'filters');
  assert.equal(popover.querySelector('#filters').getAttribute('popover'), 'auto');
  assert.equal(popover.querySelector('#filters').getAttribute('aria-label'), 'Filter settings');
  assert.equal(popover.querySelector('#filters').hasAttribute('data-anchored'), false);
  const anchored = parse(ui.Popover, {id:'anchored-filters', label:'Filter settings', anchored:true});
  assert.equal(anchored.querySelector('#anchored-filters').hasAttribute('data-anchored'), true);
  assert.equal(anchored.querySelector('#anchored-filters').hasAttribute('style'), false);
  assert.equal(anchored.querySelector('button').getAttribute('popovertarget'), 'anchored-filters');

  const tabs = parse(ui.Tabs, {id:'review', label:'Review sections', value:'first', items:[
    {id:'first', label:'Overview', content:'Contents'},
    {id:'second', label:'Unavailable', content:'Details', disabled:true},
  ]});
  assert.equal(tabs.querySelector('[role=tablist]').getAttribute('aria-label'), 'Review sections');
  const [first, second] = tabs.querySelectorAll('[role=tab]');
  const [visible, hidden] = tabs.querySelectorAll('[role=tabpanel]');
  assert.deepEqual([first.tabIndex, second.tabIndex], [0, -1]);
  assert.deepEqual([first.getAttribute('aria-selected'), second.getAttribute('aria-selected')], ['true', 'false']);
  assert.equal(second.disabled, true);
  assert.deepEqual([visible.hidden, hidden.hidden], [false, true]);
  for (const [tab, panel] of [[first, visible], [second, hidden]]) {
    assert.equal(tab.getAttribute('aria-controls'), panel.id);
    assert.equal(panel.getAttribute('aria-labelledby'), tab.id);
  }

  const tip = parse(ui.Tooltip, {id:'review-tip', label:'About reviews', text:'Describe & explain'});
  assert.equal(tip.querySelector('button').getAttribute('aria-describedby'), 'review-tip');
  assert.equal(tip.querySelector('[role=tooltip]').hidden, true);
  assert.equal(tip.querySelector('[role=tooltip]').textContent, 'Describe & explain');
  console.log(`PASS: ${name} overlay server rendering and native/ARIA structure`);
}

const {ActionMenu, Tabs} = await import('tesserae/solid/ui');
runClientProof(new URL('./verify-solid-action-menu-client.mjs', import.meta.url).href, {
  html: renderSolid(() => createComponent(ActionMenu, refreshMenu)), bootstrap: generateHydrationScript(),
});
runClientProof(new URL('./verify-solid-tabs-client.mjs', import.meta.url).href, {
  html: renderSolid(() => createComponent(Tabs, refreshTabs)), bootstrap: generateHydrationScript(),
});
