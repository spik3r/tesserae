import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString as reactSsr } from 'react-dom/server';
import { createComponent } from 'solid-js';
import { renderToString as solidSsr } from 'solid-js/web';
import * as React from '../react/ui-layout.js';
import * as Solid from '../solid/ui-layout.server.js';
import { documentFor, semanticTree } from '../solid/verify-helpers.mjs';

const resize = {label: 'Primary pane width', value: 40, onChange() {}};
const groups = [
  {label: 'Work', items: [{label: 'Overview', href: '/'}, {label: 'Evidence', href: '/evidence', current: true}]},
  {label: 'On this page', items: [{label: 'Results', href: '#results', current: 'location'}]},
];

function fixture(C, node) {
  return node(C.AppShell, {
    get rail() { return node(C.Navigation, {label: 'Workspace', variant: 'rail', groups}); },
    get children() {
      return node(C.PageLayout, {
        label: 'Review workspace',
        get children() {
          return [
            node(C.Breadcrumbs, {key: 'trail', items: [{href: '/', label: 'Home'}, {label: 'Review', current: true}]}),
            node(C.PageHeader, {key: 'header', title: 'Review <queue>', headingLevel: 2, description: 'Fictional work',
              get actions() { return node(C.Toolbar, {label: 'Review actions', children: 'Action slot'}); }}),
            node(C.SplitPane, {key: 'panes', orientation: 'vertical', resize, secondary: 'Notes', get children() {
              return node(C.Stack, {get children() {
                return [
                  node(C.Disclosure, {key: 'details', summary: 'More information', children: 'Details'}),
                  node(C.Grid, {key: 'grid', columns: 3, get children() { return node(C.Cluster, {children: 'Readings'}); }}),
                ];
              }});
            }}),
            node(C.Separator, {key: 'separator'}),
            node(C.PageFooter, {key: 'footer', children: 'Fictional evidence only'}),
          ];
        },
      });
    },
  });
}

const adapters = [
  {components: React, render: create => reactSsr(create(createElement))},
  {components: Solid, render: create => solidSsr(() => create(createComponent))},
];
const trees = [];
for (const {components: C, render} of adapters) {
  const markup = render(node => fixture(C, node));
  assert.equal(render(node => fixture(C, node)), markup);
  const document = documentFor(markup);
  const shell = document.querySelector('.ts-scope.ts-app-shell');
  const nav = shell.querySelector('.ts-app-rail nav[aria-label=Workspace][data-variant=rail]');
  assert.deepEqual([...nav.querySelectorAll('ul')].map(list => list.getAttribute('aria-label')), ['Work', 'On this page']);
  assert.deepEqual([...nav.querySelectorAll('a')].map(link => [link.textContent, link.getAttribute('href'), link.getAttribute('aria-current')]),
    [['Overview', '/', null], ['Evidence', '/evidence', 'page'], ['Results', '#results', 'location']]);
  const main = shell.querySelector('.ts-app-content > main.ts-page-layout');
  assert.equal(main.getAttribute('aria-label'), 'Review workspace');
  assert.equal(main.querySelector('.ts-page-header-copy h2').textContent, 'Review <queue>');
  assert.equal(main.querySelector('.ts-page-header-actions [role=group][aria-label="Review actions"]').textContent, 'Action slot');
  assert.equal(main.querySelector('nav[aria-label=Breadcrumbs] ol span[aria-current=page]').textContent, 'Review');
  assert.equal(main.querySelector('details summary').textContent, 'More information');
  assert.equal(main.querySelector('details').open, false);
  assert.equal(main.querySelector('.ts-layout-grid[data-columns="3"] > .ts-cluster').textContent, 'Readings');
  assert.equal(main.querySelector('.ts-split-pane').getAttribute('data-orientation'), 'vertical');
  assert.equal(main.querySelector('.ts-split-secondary').textContent, 'Notes');
  const range = main.querySelector('input[type=range]');
  assert.equal(range.labels[0].textContent, resize.label);
  assert.deepEqual([range.min, range.max, range.valueAsNumber], ['20', '80', 40]);
  assert.equal(main.querySelector('hr.ts-separator').localName, 'hr');
  assert.equal(main.querySelector('footer.ts-page-footer').textContent, 'Fictional evidence only');
  const split = main.querySelector('.ts-split-pane');
  assert.equal(split.style.getPropertyValue('--ts-split-primary'), '40fr');
  assert.equal(split.style.getPropertyValue('--ts-split-secondary'), '60fr');
  split.removeAttribute('style');
  trees.push(semanticTree(shell));

  const bare = documentFor(render(node => node(C.AppShell, {get children() {
    return node(C.SplitPane, {resize, children: 'Primary'});
  }})));
  assert.equal(bare.querySelector('.ts-app-rail, .ts-split-secondary, .ts-split-resize, [data-secondary]'), null);
  const open = documentFor(render(node => node(C.Disclosure, {summary: 'Open by default', open: true})));
  assert.equal(open.querySelector('details').open, true);
  const inline = documentFor(render(node => node(C.Navigation, {label: 'Links', items: groups[0].items})));
  assert.equal(inline.querySelector('nav').getAttribute('data-variant'), 'inline');
  const standalone = documentFor(render(node => node(C.PageHeader, {title: 'Default heading'})));
  assert.equal(standalone.querySelector('h1').textContent, 'Default heading');
  assert.equal(standalone.querySelector('.ts-page-header-actions'), null);

  assert.throws(() => render(node => node(C.PageLayout, {as: 'article'})), {path: '$.as'});
  assert.throws(() => render(node => node(C.Grid, {columns: 5})), {path: '$.columns'});
  assert.throws(() => render(node => node(C.Navigation, {label: 'Links', items: [{label: 'Unsafe', href: 'unsupported:page'}]})), {path: '$.href'});
  assert.throws(() => render(node => node(C.Breadcrumbs, {items: [{label: 'Unsafe', href: 'unsafe\nlink'}]})), {path: '$.href'});
  assert.throws(() => render(node => node(C.SplitPane, {secondary: 'Notes', resize: {...resize, value: 5}})), {path: '$.resize.value'});
}
assert.deepEqual(trees[0], trees[1]);
console.log('React and Solid layout SSR preserve native structure, slots, links and resize attributes');
