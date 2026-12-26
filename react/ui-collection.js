import {
  downloadCollectionCsv, rememberFilterAction, pageLabel, paginationPages, rememberPaginationStep,
  removeFilterLabel, restoreFilterFocus, restorePaginationFocus, toggleRecordGroups,
} from '../common/ui-collection.js';
import { createElement as h, useLayoutEffect, useRef, useState } from 'react';
import { metricHeadingTag } from '../common/validation.js';

export function OverviewLayout({header, summary, context, children}) {
  return h('div', {className: 'ts-overview'},
    h('div', {className: 'ts-overview-intro'}, header, summary),
    context,
    h('div', {className: 'ts-overview-content'}, children));
}

export function ContextNotice({title, tone = 'info', children, action}) {
  return h('div', {className: 'ts-context-notice', 'data-notice-tone': tone},
    h('div', {className: 'ts-context-copy'},
      h('strong', null, title),
      children == null ? null : h('div', {className: 'ts-context-body'}, children)),
    action == null ? null : h('div', {className: 'ts-context-action'}, action));
}

export function SummaryStrip({label, items}) {
  return h('dl', {className: 'ts-summary-strip', 'aria-label': label},
    items.map(({id, label: itemLabel, value, description}) =>
      h('div', {key: id, className: 'ts-summary-item'},
        h('dt', null, itemLabel),
        h('dd', {className: 'ts-summary-value'}, value),
        description ? h('dd', {className: 'ts-summary-description'}, description) : null)));
}

export function RecordGroup({title, countLabel, defaultOpen = false, expandLabel = 'Expand', collapseLabel = 'Collapse', children}) {
  const [initialOpen] = useState(defaultOpen);
  return h('details', {className: 'ts-record-group', open: initialOpen},
    h('summary', {className: 'ts-record-summary'},
      h('span', null, title),
      countLabel ? h('span', {className: 'ts-record-count'}, countLabel) : null,
      h('span', {className: 'ts-record-toggle-label', 'aria-hidden': true},
        h('span', {className: 'ts-record-expand'}, expandLabel),
        h('span', {className: 'ts-record-collapse'}, collapseLabel))),
    h('div', {className: 'ts-record-body'}, children));
}

export function RecordIdentity({title, secondary}) {
  return h('span', {className: 'ts-record-identity'},
    h('strong', null, title),
    secondary ? h('span', {className: 'ts-record-secondary'}, secondary) : null);
}

export function DetailGrid({sections, headingLevel}) {
  const tag = metricHeadingTag(headingLevel);
  return h('div', {className: 'ts-detail-grid'},
    sections.map(({id, title, content}) =>
      h('section', {key: id, className: 'ts-detail-section'},
        h(tag, {className: 'ts-detail-heading'}, title), content)));
}

export { createCollectionCsv } from '../common/ui-collection.js';

export function CollectionToolbar({
  label = 'Collection actions', groupsId, csv, print, expandLabel = 'Expand all',
  collapseLabel = 'Collapse all', csvLabel = 'Download CSV', printLabel = 'Print / Save as PDF',
}) {
  function button(text, onClick, controls) {
    return h('button', {type: 'button', className: 'ts-button', 'aria-controls': controls, onClick}, text);
  }
  return h('div', {className: 'ts-collection-toolbar', role: 'group', 'aria-label': label},
    groupsId ? button(expandLabel, event => toggleRecordGroups(event.currentTarget, groupsId, true), groupsId) : null,
    groupsId ? button(collapseLabel, event => toggleRecordGroups(event.currentTarget, groupsId, false), groupsId) : null,
    csv ? button(csvLabel, event => downloadCollectionCsv(event.currentTarget, csv)) : null,
    print ? button(printLabel, event => event.currentTarget.ownerDocument.defaultView.print()) : null);
}

export function Pagination({
  page, totalPages, onPageChange, label = 'Pagination', previousLabel = 'Previous', nextLabel = 'Next',
  getPageLabel = pageLabel,
}) {
  const model = paginationPages(page, totalPages);
  const current = model?.current;
  const pendingFocus = useRef(null);
  useLayoutEffect(() => {
    pendingFocus.current = restorePaginationFocus(pendingFocus.current, current, totalPages);
  }, [current, totalPages]);
  if (!model) return null;

  function step(text, destination, disabled) {
    return h('li', null, h('button', {type: 'button', className: 'ts-button', disabled,
      onClick(event) {
        pendingFocus.current = rememberPaginationStep(event.currentTarget, current, destination);
        onPageChange(destination);
      },
      onBlur(event) {
        if (!event.currentTarget.disabled) pendingFocus.current = null;
      },
    }, text));
  }

  function pageButton(destination) {
    return h('button', {type: 'button', className: 'ts-button',
      'aria-label': getPageLabel(destination), 'aria-current': destination === current ? 'page' : undefined,
      onClick() { if (destination !== current) onPageChange(destination); },
    }, destination);
  }
  return h('nav', {className: 'ts-pagination', 'aria-label': label},
    h('ul', null,
      step(previousLabel, current - 1, current === 1),
      model.pages.map((destination, index) => destination === null
        ? h('li', {key: `gap-${index}`, className: 'ts-pagination-gap', 'aria-hidden': true}, '…')
        : h('li', {key: destination}, pageButton(destination))),
      step(nextLabel, current + 1, current === totalPages)));
}

export function AppliedFilters({
  items, onRemove, onClear, label = 'Applied filters', clearLabel = 'Clear all', getRemoveLabel = removeFilterLabel,
}) {
  const pendingFocus = useRef(null);
  useLayoutEffect(() => {
    pendingFocus.current = restoreFilterFocus(pendingFocus.current, items);
  }, [items, onClear]);
  function cancelFocus(event) {
    // An intentional blur can have no related target (e.g. clicking the body).
    // If the button is still mounted, conservatively cancel the request.
    // Do not cancel a null-target blur after the requested DOM removal.
    if (pendingFocus.current?.button === event.currentTarget && (event.relatedTarget || event.currentTarget.isConnected)) {
      pendingFocus.current = null;
    }
  }
  return h('div', {className: 'ts-applied-filters', role: 'group', 'aria-label': label, tabIndex: -1},
    items.length ? h('ul', null, items.map(item => h('li', {key: item.id},
      h('button', {type: 'button', className: 'ts-button ts-filter-chip', 'aria-label': getRemoveLabel(item),
        onClick(event) {
          pendingFocus.current = rememberFilterAction(event.currentTarget, items, true, item.id);
          onRemove(item.id);
        },
        onBlur: cancelFocus,
      }, h('span', null, item.label), h('span', {'aria-hidden': true}, '×'))))) : null,
    items.length && onClear ? h('button', {type: 'button', className: 'ts-button ts-filter-clear',
      onClick(event) {
        pendingFocus.current = rememberFilterAction(event.currentTarget, items, false);
        onClear();
      },
      onBlur: cancelFocus,
    }, clearLabel) : null);
}
