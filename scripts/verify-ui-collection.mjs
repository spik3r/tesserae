import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToString as renderReact } from 'react-dom/server';
import { createComponent } from 'solid-js';
import { generateHydrationScript, renderToString as renderSolid } from 'solid-js/web';
import * as react from 'tesserae/react/ui';
import * as solid from 'tesserae/solid/ui';
import { documentFor, runClientProof, semanticTree } from '../solid/verify-helpers.mjs';
import { detailFixture } from './verify-solid-detail-grid-client.mjs';

function collection(api, render) {
  return render(api.OverviewLayout, {
    header: 'Equipment ledger',
    summary: render(api.SummaryStrip, {label: 'Equipment totals', items: [
      {id: 'zero', label: 'Awaiting pickup', value: 0},
      {id: 'pending', label: 'Last inspection', value: 'Unrecorded', description: 'Paper checklist still in transit'},
    ]}),
    context: render(api.ContextNotice, {title: 'Collection notes', tone: 'warning', children: 'Counts reflect checked-in gear.'}),
    children: [
      render(api.RecordGroup, {key: 'kits', title: 'Workshop kits', countLabel: '1 item', defaultOpen: true,
        children: render(api.RecordIdentity, {title: 'Ceramics & glaze kit', secondary: 'Cabinet <B>'})}),
      render(api.RecordGroup, {key: 'spares', title: 'Spare kits', children: 'Spare kit inventory'}),
      render(api.DataTable, {key: 'table', id: 'gear', caption: 'Kits', layout: 'fit',
        rows: [{id: 'kit', name: 'Sample kit'}], getRowId: row => row.id,
        columns: [{id: 'name', label: 'Name', value: row => row.name, rowHeader: true}]}),
      render(api.DetailGrid, {key: 'detail', headingLevel: 3, sections: [
        {id: 'care', title: 'Handling', content: 'Store upright.'},
        {id: 'review', title: 'Review', content: 'Checklist in transit.'},
      ]}),
    ],
  });
}

const styles = readFileSync(new URL(import.meta.resolve('tesserae/framework.css')), 'utf8');
function nestedGroups(api, render) {
  return render(api.RecordGroup, {title: 'Inspection', defaultOpen: true,
    children: render(api.RecordGroup, {title: 'Photographs', expandLabel: 'View photos', collapseLabel: 'Hide photos'})});
}
for (const html of [renderReact(nestedGroups(react, createElement)), renderSolid(() => nestedGroups(solid, createComponent))]) {
  const document = documentFor(`<style>${styles}</style><main class="ts-scope">${html}</main>`);
  const cues = () => [...document.querySelectorAll('.ts-record-toggle-label > span')]
    .filter(node => document.defaultView.getComputedStyle(node).display !== 'none')
    .map(node => node.textContent);
  const inner = document.querySelector('details details');
  assert.deepEqual(cues(), ['Collapse', 'View photos']);
  inner.open = true;
  assert.deepEqual(cues(), ['Collapse', 'Hide photos']);
  inner.open = false;
  assert.deepEqual(cues(), ['Collapse', 'View photos']);
  document.defaultView.close();
}

const reactHtml = renderReact(collection(react, createElement));
const solidHtml = renderSolid(() => collection(solid, createComponent));
const trees = [reactHtml, solidHtml].map(html => {
  const content = documentFor(html).querySelector('.ts-overview');
  const counts = content.querySelector('dl[aria-label="Equipment totals"]');
  assert.deepEqual([...counts.querySelectorAll('.ts-summary-value')].map(node => node.textContent), ['0', 'Unrecorded']);
  assert.equal(content.querySelector('.ts-context-notice').dataset.noticeTone, 'warning');
  assert.deepEqual([...content.querySelectorAll('details')].map(node => node.open), [true, false]);
  assert.match(content.querySelector('summary').textContent, /Workshop kits.*1 item/u);
  assert.equal(content.querySelector('.ts-record-secondary').textContent, 'Cabinet <B>');
  assert.equal(content.querySelector('.ts-data-table').dataset.layout, 'fit');
  assert.deepEqual([...content.querySelectorAll('h3')].map(node => node.textContent), ['Handling', 'Review']);
  return semanticTree(content);
});
assert.deepEqual(trees[0], trees[1]);
console.log('React and Solid collection overviews share native summary, disclosure and detail structure.');

for (const [api, render] of [
  [react, (Component, props) => renderReact(createElement(Component, props))],
  [solid, (Component, props) => renderSolid(() => createComponent(Component, props))],
]) {
  const controls = documentFor(render(api.CollectionToolbar, {
    groupsId: 'workshop-groups', print: true, csv: {headers: ['Name'], rows: [['Kit']]},
  })).querySelectorAll('button');
  assert.deepEqual([...controls].map(node => node.textContent),
    ['Expand all', 'Collapse all', 'Download CSV', 'Print / Save as PDF']);
  assert.equal(controls[0].getAttribute('aria-controls'), 'workshop-groups');
  const table = documentFor(render(api.DataTable, {
    id: 'gear-actions', caption: 'Kits', rows: [{id: 'one', name: 'Kit'}], getRowId: row => row.id,
    columns: [{id: 'name', label: 'Name', value: row => row.name, rowHeader: true}],
    getRowActions: (_row, rowLabel) => rowLabel,
  })).querySelector('table');
  assert.equal(table.querySelector('th.ts-data-table-actions').textContent, 'Actions');
  assert.equal(table.querySelector('td.ts-data-table-actions').textContent, 'Kit');
  const menu = documentFor(render(api.RowActionMenu, {
    rowLabel: 'Kit', items: [{id: 'review', label: 'Review', onSelect() {}}],
  }));
  assert.equal(menu.querySelector('button').getAttribute('aria-label'), 'Actions: Kit');
  assert.equal(menu.querySelector('[role="menu"]').getAttribute('popover'), 'manual');
  assert.equal(api.createCollectionCsv(['Name', 'Count'], [['A, "B"', -1], ['  =1+1', 0], ['line\nbreak', null]]),
    ['"Name","Count"', '"A, ""B""","-1"', "\"'  =1+1\",\"0\"", '"line\nbreak",""', ''].join('\r\n'));
  assert.throws(() => api.createCollectionCsv(['Name'], [['A', 'B']]), /same width/u);
}

for (const [api, render] of [
  [react, (Component, props) => renderReact(createElement(Component, props))],
  [solid, (Component, props) => renderSolid(() => createComponent(Component, props))],
]) {
  const pagination = props => documentFor(render(api.Pagination, {
    label: 'Equipment pages', page: 7, totalPages: 100, onPageChange() {}, ...props,
  }));
  const middle = pagination();
  assert.equal(middle.querySelector('nav').getAttribute('aria-label'), 'Equipment pages');
  assert.deepEqual([...middle.querySelectorAll('li')].map(node => node.textContent),
    ['Previous', '1', '…', '6', '7', '8', '…', '100', 'Next']);
  assert.equal(middle.querySelector('[aria-current=page]').getAttribute('aria-label'), 'Page 7');
  assert.equal(middle.querySelectorAll('.ts-pagination-gap[aria-hidden=true]').length, 2);
  assert.equal(pagination({page: 0}).querySelector('button').disabled, true);
  assert.equal(pagination({page: 120}).querySelector('li:last-child button').disabled, true);
  assert.equal(pagination({totalPages: 0}).querySelector('nav'), null);

  const filters = documentFor(render(api.AppliedFilters, {
    items: [{id: 'ready', label: 'Status: Ready'}], onRemove() {}, onClear() {},
  }));
  assert.deepEqual([...filters.querySelectorAll('button')].map(button => button.getAttribute('aria-label') ?? button.textContent),
    ['Remove filter: Status: Ready', 'Clear all']);
  assert.equal(filters.querySelector('button span[aria-hidden=true]').textContent, '×');
}
console.log('React and Solid pagination and applied filters share navigation and removal semantics.');

runClientProof(new URL('./verify-solid-detail-grid-client.mjs', import.meta.url).href, {
  html: renderSolid(() => detailFixture(createComponent, solid)), bootstrap: generateHydrationScript(),
});
