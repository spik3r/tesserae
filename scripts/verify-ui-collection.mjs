import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString as renderReact } from 'react-dom/server';
import { createComponent } from 'solid-js';
import { renderToString as renderSolid } from 'solid-js/web';
import * as react from 'tesserae/react/ui';
import * as solid from 'tesserae/solid/ui';
import { documentFor, semanticTree } from '../solid/verify-helpers.mjs';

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
