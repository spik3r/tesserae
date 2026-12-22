import { createEffect, createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { metricHeadingTag } from '../common/validation.js';
import {
  activeTableSort, changeTableSelection, hasContent, matchRuns, nextSort, tableEntries, tableRowSelectionLabel,
  tableSearchCount, tableSections, tableSelectionState, toggleDetail, viewTitles,
} from '../common/ui-data.js';

function SelectionCheckbox(props) {
  function change(event) {
    const input = event.currentTarget;
    if (!props.disabled) props.onChange(input.checked);
    input.checked = props.checked;
    input.indeterminate = !!props.mixed;
  }
  return <input type="checkbox" aria-label={props.label} checked={props.checked}
    prop:indeterminate={!!props.mixed} disabled={props.disabled} onChange={change} />;
}

function DataRow(props) {
  const detail = createMemo(() => props.getRowDetail?.(props.entry.row));
  const available = () => hasContent(detail());
  const open = () => available() && props.expanded.has(props.entry.id);
  const detailId = () => `${props.tableId}-detail-${props.entry.index}`;
  return <>
    <tr>
      <Show when={props.selection}><td class="ts-data-table-selection">
        <SelectionCheckbox label={tableRowSelectionLabel(props.selection, props.entry)} checked={props.selected} disabled={!props.selectable}
          onChange={checked => props.onSelect([props.entry.id], checked)} />
      </td></Show>
      <Show when={props.getRowDetail}>
        <td class="ts-data-table-disclosure">
          <Show when={available()}>
            <button type="button" class="ts-data-table-detail-toggle"
              aria-label={`${props.detailLabel}: ${props.entry.label}`}
              aria-expanded={open()} aria-controls={detailId()}
              onClick={() => props.onToggle(props.entry.id)}>{props.detailLabel}</button>
          </Show>
        </td>
      </Show>
      <For each={props.columns}>{(column, index) =>
        <Dynamic component={column.rowHeader ? 'th' : 'td'} scope={column.rowHeader ? 'row' : undefined}>
          {column.render ? column.render(props.entry.row) : String(props.entry.values[index()] ?? '')}
        </Dynamic>
      }</For>
      <Show when={props.getRowActions}><td class="ts-data-table-actions">
        {props.getRowActions?.(props.entry.row, String(props.entry.label))}
      </td></Show>
    </tr>
    <Show when={available()}>
      <tr id={detailId()} class="ts-data-table-detail-row" hidden={!open()}>
        <td colSpan={props.span} class="ts-data-table-detail"><Show when={open()}>{detail()}</Show></td>
      </tr>
    </Show>
  </>;
}

export function DataTable(props) {
  const [localQuery, setLocalQuery] = createSignal('');
  const [localSort, setLocalSort] = createSignal(null);
  const [expanded, setExpanded] = createSignal(new Set());
  const manualSearch = () => props.searchMode === 'manual';
  const manualSort = () => props.sortMode === 'manual';
  const controlledSort = () => manualSort() || props.sortState !== undefined;
  const canSort = () => !controlledSort() || !!props.onSortChange;
  const filter = () => manualSearch() ? '' : props.searchQuery ?? (props.searchLabel ? localQuery() : '');
  const sort = createMemo(() => activeTableSort(props.columns, controlledSort() ? props.sortState : localSort()));
  const entries = createMemo(() => tableEntries(props.rows, props.columns, props.getRowId, props.getRowGroup));
  const sections = createMemo(() => tableSections(entries(), props.columns, filter(), sort(), manualSort()));
  let table;
  let pendingBodyFocus;
  function clearBodyFocus() {
    if (!pendingBodyFocus) return;
    pendingBodyFocus.target.removeEventListener('blur', pendingBodyFocus.cancel);
    pendingBodyFocus = undefined;
  }
  const bodies = createMemo(previous => {
    const items = sections();
    const runs = matchRuns(manualSort() && props.getRowGroup ? items : null, previous?.runs);
    clearBodyFocus();
    // A keyed tbody move can blur a retained control even though the node
    // survives. Capture only a focused table-body descendant before a reorder.
    if (table && runs && previous?.runs && (runs.keys.length !== previous.runs.keys.length ||
        runs.keys.some((key, index) => key !== previous.runs.keys[index]))) {
      const target = table.ownerDocument.activeElement;
      const body = target?.closest('tbody');
      const oldKey = body && previous.runs.keys[Array.from(table.tBodies).indexOf(body)];
      if (oldKey !== undefined && runs.keys.includes(oldKey) && table.contains(target)) {
        const cancel = event => {
          if (event.relatedTarget || target.isConnected) clearBodyFocus();
        };
        pendingBodyFocus = {target, cancel};
        target.addEventListener('blur', cancel);
      }
    }
    const byKey = new Map(items.map((section, index) => [runs?.keys[index] ?? index, section]));
    return {runs, byKey};
  });
  createEffect(() => {
    bodies();
    const target = pendingBodyFocus?.target;
    clearBodyFocus();
    // Restore only the same retained element, and only when the DOM move
    // left focus on the body. A connected blur or another focused element wins.
    if (target?.isConnected && table.contains(target) && target.ownerDocument.activeElement === target.ownerDocument.body) {
      target.focus({preventScroll: true});
    }
  });
  onCleanup(clearBodyFocus);
  const count = createMemo(() => sections().reduce((total, section) => total + section.rows.length, 0));
  const selected = createMemo(() => props.selection ? new Set(props.selection.selectedIds) : null);
  const all = createMemo(() => selected() ? tableSelectionState(sections(), selected(), props.selection.isRowSelectable) : null);
  const span = () => props.columns.length + Number(!!props.getRowDetail) + Number(!!props.getRowActions) + Number(!!props.selection);
  const detailLabel = () => props.detailLabel ?? 'Details';

  function changeSearch(event) {
    const input = event.currentTarget;
    const next = input.value;
    if (props.searchQuery === undefined) setLocalQuery(next);
    props.onSearchChange?.(next);
    // Restore the host value when an edit is declined or transformed.
    if (props.searchQuery !== undefined && input.value !== props.searchQuery) input.value = props.searchQuery;
  }

  function changeSort(id) {
    const next = nextSort(sort(), id);
    if (!controlledSort()) setLocalSort(next);
    props.onSortChange?.(next);
  }

  function changeSelection(ids, checked) {
    props.selection.onChange(changeTableSelection(selected(), ids, checked));
  }

  return (
    <div class="ts-data-table" data-layout={props.layout === 'fit' ? 'fit' : undefined}>
      <Show when={props.searchLabel}>
        <div class="ts-data-table-tools">
          <label>{props.searchLabel}<input type="search" value={props.searchQuery ?? localQuery()}
            readOnly={props.searchQuery !== undefined && !props.onSearchChange} onInput={changeSearch} /></label>
          <output class="ts-data-table-count">{tableSearchCount(count(), props.rows.length, manualSearch())}</output>
        </div>
      </Show>
      <div class="ts-table-scroll" role="region" aria-label={props.caption} tabIndex="0">
        <table ref={table}>
          <caption>{props.caption}</caption>
          <thead><tr>
            <Show when={all()}>{visible => <th scope="col" class="ts-data-table-selection">
              <SelectionCheckbox label={props.selection.selectAllLabel ?? 'Select all visible rows'} checked={visible().checked}
                mixed={visible().mixed} disabled={!visible().ids.size} onChange={checked => changeSelection(visible().ids, checked)} />
            </th>}</Show>
            <Show when={props.getRowDetail}><th scope="col" class="ts-data-table-disclosure">{detailLabel()}</th></Show>
            <For each={props.columns}>{column => {
              const direction = () => sort()?.id === column.id ? sort().direction : undefined;
              const label = () => <Show when={direction()} fallback={column.label}>
                <span class="ts-data-table-sort-label">{column.label}</span>
                <span class="ts-data-table-sort-indicator" aria-hidden="true" />
              </Show>;
              return <th scope="col" aria-sort={direction()}>
                <Show when={column.sortable && canSort()} fallback={label()}>
                  <button type="button" class="ts-data-table-sort" onClick={() => changeSort(column.id)}>
                    {label()}
                  </button>
                </Show>
              </th>;
            }}</For>
            <Show when={props.getRowActions}><th scope="col" class="ts-data-table-actions">{props.actionsLabel ?? 'Actions'}</th></Show>
          </tr></thead>
          <Show when={count()} fallback={<tbody><tr><td colSpan={span()}>{props.emptyLabel ?? 'No results'}</td></tr></tbody>}>
            <For each={[...bodies().byKey.keys()]}>{key => {
              // Keep the last section readable until the keyed list disposes it.
              const section = createMemo(previous => bodies().byKey.get(key) ?? previous);
              const rowsById = createMemo(() => new Map(section().rows.map(entry => [entry.id, entry])));
              return <tbody aria-label={section().name}>
                <Show when={section().name !== undefined}>
                  <tr class="ts-data-table-group"><th scope="rowgroup" colSpan={span()}>{section().name}</th></tr>
                </Show>
                <For each={[...rowsById().keys()]}>{id => {
                  // Keep the last entry readable until the list disposes a removed row.
                  const entry = createMemo(previous => rowsById().get(id) ?? previous);
                  return <DataRow entry={entry()} columns={props.columns} tableId={props.id} detailLabel={detailLabel()} span={span()}
                    getRowDetail={props.getRowDetail} getRowActions={props.getRowActions} expanded={expanded()}
                    selection={props.selection} selected={selected()?.has(id)} selectable={all()?.ids.has(id)} onSelect={changeSelection}
                    onToggle={id => setExpanded(current => toggleDetail(current, id))} />;
                }}</For>
              </tbody>;
            }}</For>
          </Show>
        </table>
      </div>
    </div>
  );
}

export function Badge(props) {
  return <span class="ts-badge" data-tone={props.tone ?? 'neutral'}>{props.children}</span>;
}

export function Panel(props) {
  return (
    <section class="ts-panel" aria-label={props.title}>
      <Show when={props.title || props.description || hasContent(props.actions)}>
        <header class="ts-panel-header">
          <div>
            <Show when={props.title}><Dynamic component={metricHeadingTag(props.headingLevel)}>{props.title}</Dynamic></Show>
            <Show when={props.description}><p>{props.description}</p></Show>
          </div>
          <Show when={hasContent(props.actions)}><div class="ts-panel-actions">{props.actions}</div></Show>
        </header>
      </Show>
      {props.children}
    </section>
  );
}

export function EmptyState(props) {
  return (
    <section class="ts-empty-state" aria-label={props.title}>
      <Dynamic component={metricHeadingTag(props.headingLevel)}>{props.title}</Dynamic>
      <Show when={props.description}><p>{props.description}</p></Show>
      {props.action}
    </section>
  );
}

export function ViewState(props) {
  return (
    <div class="ts-view-state" data-state={props.state}>
      <Show when={props.state !== 'ready'}>
        <div class="ts-view-state-message" role={props.state === 'error' ? 'alert' : 'status'}>
          <strong>{props.title ?? viewTitles[props.state]}</strong>
          <Show when={props.description}><p>{props.description}</p></Show>
        </div>
        {props.action}
      </Show>
      <Show when={props.state === 'error' && props.onRetry}>
        <button type="button" onClick={() => props.onRetry?.()}>{props.retryLabel ?? 'Try again'}</button>
      </Show>
      <Show when={props.state === 'loading'}><div class="ts-view-state-skeleton" aria-hidden="true" /></Show>
      <Show when={props.state === 'ready' || props.state === 'stale'}>
        <div class="ts-view-state-content">{props.children}</div>
      </Show>
    </div>
  );
}
