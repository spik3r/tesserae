import { createElement as h, Fragment, useMemo, useState } from 'react';
import { metricHeadingTag } from '../common/validation.js';
import {
  activeTableSort, changeTableSelection, hasContent, nextSort, tableEntries, tableRowSelectionLabel,
  tableSearchCount, tableSections, tableSelectionState, toggleDetail, viewTitles,
} from '../common/ui-data.js';

function DataRow({entry, columns, id, detailLabel, span, getRowDetail, getRowActions, expanded, onToggle,
  selection, selected, selectable, onSelect}) {
  const detail = getRowDetail?.(entry.row);
  const available = hasContent(detail);
  const open = available && expanded.has(entry.id);
  const detailId = `${id}-detail-${entry.index}`;
  return h(Fragment, null,
    h('tr', null,
      selection && h('td', {className: 'ts-data-table-selection'}, h('input', {
        type: 'checkbox', 'aria-label': tableRowSelectionLabel(selection, entry), checked: selected.has(entry.id),
        disabled: !selectable,
        onChange: selectable ? event => onSelect([entry.id], event.currentTarget.checked) : undefined,
      })),
      getRowDetail && h('td', {className: 'ts-data-table-disclosure'}, available && h('button', {
        type: 'button',
        className: 'ts-data-table-detail-toggle',
        'aria-label': `${detailLabel}: ${entry.label}`,
        'aria-expanded': open,
        'aria-controls': detailId,
        onClick: () => onToggle(entry.id),
      }, detailLabel)),
      columns.map((column, index) =>
        h(column.rowHeader ? 'th' : 'td', {key: column.id, scope: column.rowHeader ? 'row' : undefined},
          column.render ? column.render(entry.row) : String(entry.values[index] ?? ''))),
      getRowActions ? h('td', {className: 'ts-data-table-actions'}, getRowActions(entry.row, String(entry.label))) : null),
    available && h('tr', {id: detailId, className: 'ts-data-table-detail-row', hidden: !open},
      h('td', {colSpan: span, className: 'ts-data-table-detail'}, open ? detail : null)));
}

// A manual group label can repeat in separate runs. Reuse each previous run
// once when a row survives in that group; do not key by its first row or position.
function matchRuns(sections, previous) {
  if (!sections) return null;
  const byId = new Map();
  const used = new Set();
  let next = previous?.next ?? 0;
  const keys = sections.map(({name, rows}) => {
    let key;
    for (const {id} of rows) {
      const run = previous?.byId.get(id);
      if (run && run.name === name && !used.has(run.key)) {
        key = run.key;
        break;
      }
    }
    key ??= next++;
    used.add(key);
    const run = {name, key};
    for (const {id} of rows) byId.set(id, run);
    return `run:${key}`;
  });
  return {sections, byId, keys, next};
}

export function DataTable({
  id, caption, columns, rows, getRowId, getRowDetail, getRowGroup, getRowActions, actionsLabel = 'Actions',
  searchLabel, searchQuery, onSearchChange, searchMode, sortState, onSortChange, sortMode, selection,
  emptyLabel = 'No results', detailLabel = 'Details', layout,
}) {
  const [localQuery, setLocalQuery] = useState('');
  const [localSort, setLocalSort] = useState(null);
  const [expanded, setExpanded] = useState(() => new Set());
  const manualSearch = searchMode === 'manual';
  const manualSort = sortMode === 'manual';
  const controlledSort = manualSort || sortState !== undefined;
  const canSort = !controlledSort || !!onSortChange;
  const filter = manualSearch ? '' : searchQuery ?? (searchLabel ? localQuery : '');
  const sort = activeTableSort(columns, controlledSort ? sortState : localSort);
  const entries = useMemo(() => tableEntries(rows, columns, getRowId, getRowGroup), [rows, columns, getRowId, getRowGroup]);
  const sections = useMemo(() => tableSections(entries, columns, filter, sort, manualSort), [entries, columns, filter, sort, manualSort]);
  const manualRuns = manualSort && getRowGroup ? sections : null;
  const [previousRuns, setPreviousRuns] = useState(() => matchRuns(manualRuns));
  const runs = (previousRuns?.sections ?? null) === manualRuns ? previousRuns : matchRuns(manualRuns, previousRuns);
  if (runs !== previousRuns) setPreviousRuns(runs);
  const count = sections.reduce((total, section) => total + section.rows.length, 0);
  const selected = selection ? new Set(selection.selectedIds) : null;
  const all = selected ? tableSelectionState(sections, selected, selection.isRowSelectable) : null;
  const span = columns.length + Number(!!getRowDetail) + Number(!!getRowActions) + Number(!!selection);

  function changeSearch(event) {
    const next = event.currentTarget.value;
    if (searchQuery === undefined) setLocalQuery(next);
    onSearchChange?.(next);
  }

  function changeSort(id) {
    if (!controlledSort) setLocalSort(current => nextSort(current, id));
    onSortChange?.(nextSort(sort, id));
  }

  function changeSelection(ids, checked) {
    selection.onChange(changeTableSelection(selected, ids, checked));
  }

  return h('div', {className: 'ts-data-table', 'data-layout': layout === 'fit' ? 'fit' : undefined},
    searchLabel && h('div', {className: 'ts-data-table-tools'},
      h('label', null, searchLabel,
        h('input', {type: 'search', value: searchQuery ?? localQuery, readOnly: searchQuery !== undefined && !onSearchChange,
          onChange: changeSearch})),
      h('output', {className: 'ts-data-table-count'}, tableSearchCount(count, rows.length, manualSearch))),
    h('div', {className: 'ts-table-scroll', role: 'region', 'aria-label': caption, tabIndex: 0},
      h('table', null,
        h('caption', null, caption),
        h('thead', null, h('tr', null,
          all && h('th', {scope: 'col', className: 'ts-data-table-selection'}, h('input', {
            type: 'checkbox', 'aria-label': selection.selectAllLabel ?? 'Select all visible rows',
            checked: all.checked, disabled: !all.ids.size,
            ref: input => { if (input) input.indeterminate = all.mixed; },
            onChange: all.ids.size ? event => {
              const input = event.currentTarget;
              const checked = input.checked;
              // The native click clears mixed state before a host accepts or rejects the edit.
              input.indeterminate = all.mixed;
              changeSelection(all.ids, checked);
            } : undefined,
          })),
          getRowDetail && h('th', {scope: 'col', className: 'ts-data-table-disclosure'}, detailLabel),
          columns.map(column => {
            const direction = sort?.id === column.id ? sort.direction : undefined;
            const label = direction ? h(Fragment, null,
              h('span', {className: 'ts-data-table-sort-label'}, column.label),
              h('span', {className: 'ts-data-table-sort-indicator', 'aria-hidden': true})) : column.label;
            return h('th', {key: column.id, scope: 'col', 'aria-sort': direction}, column.sortable && canSort
              ? h('button', {type: 'button', className: 'ts-data-table-sort', onClick: () => changeSort(column.id)}, label)
              : label);
          }),
          getRowActions ? h('th', {scope: 'col', className: 'ts-data-table-actions'}, actionsLabel) : null)),
        count === 0 ? h('tbody', null, h('tr', null, h('td', {colSpan: span}, emptyLabel))) :
          sections.map(({name, rows}, index) => h('tbody', {
            key: runs ? runs.keys[index] : name === undefined ? 'ungrouped' : `group:${name}`, 'aria-label': name,
          },
            name !== undefined && h('tr', {className: 'ts-data-table-group'}, h('th', {scope: 'rowgroup', colSpan: span}, name)),
            rows.map(entry => h(DataRow, {key: entry.id, entry, columns, id, detailLabel, span, getRowDetail, getRowActions, expanded,
              selection, selected, selectable: all?.ids.has(entry.id), onSelect: changeSelection,
              onToggle: rowId => setExpanded(current => toggleDetail(current, rowId)),
            })))))));
}

export function Badge({tone = 'neutral', children}) {
  return h('span', {className: 'ts-badge', 'data-tone': tone}, children);
}

export function Panel({title, headingLevel, description, actions, children}) {
  const showActions = hasContent(actions);
  return h('section', {className: 'ts-panel', 'aria-label': title},
    (title || description || showActions) && h('header', {className: 'ts-panel-header'},
      h('div', null, title && h(metricHeadingTag(headingLevel), null, title), description && h('p', null, description)),
      showActions && h('div', {className: 'ts-panel-actions'}, actions)),
    children);
}

export function EmptyState({title, headingLevel, description, action}) {
  return h('section', {className: 'ts-empty-state', 'aria-label': title},
    h(metricHeadingTag(headingLevel), null, title), description && h('p', null, description), action);
}

export function ViewState({state, title, description, action, onRetry, retryLabel = 'Try again', children}) {
  const ready = state === 'ready';
  const message = h('div', {className: 'ts-view-state-message', role: state === 'error' ? 'alert' : 'status'},
    h('strong', null, title ?? viewTitles[state]), description && h('p', null, description));
  return h('div', {className: 'ts-view-state', 'data-state': state},
    !ready && message,
    !ready && action,
    state === 'error' && onRetry && h('button', {type: 'button', onClick: onRetry}, retryLabel),
    state === 'loading' && h('div', {className: 'ts-view-state-skeleton', 'aria-hidden': true}),
    (ready || state === 'stale') && h('div', {className: 'ts-view-state-content'}, children));
}
