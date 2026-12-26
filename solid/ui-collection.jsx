import {
  downloadCollectionCsv, rememberFilterAction, pageLabel, paginationPages, rememberPaginationStep,
  removeFilterLabel, restoreFilterFocus, restorePaginationFocus, toggleRecordGroups,
} from '../common/ui-collection.js';
import { children, createEffect, createMemo, For, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { navigationKeys as keysByOccurrence } from '../common/ui-layout.js';
import { metricHeadingTag } from '../common/validation.js';

export function OverviewLayout(props) {
  return <div class="ts-overview">
    <div class="ts-overview-intro">{props.header}{props.summary}</div>
    {props.context}
    <div class="ts-overview-content">{props.children}</div>
  </div>;
}

export function ContextNotice(props) {
  const body = children(() => props.children);
  const action = children(() => props.action);
  return <div class="ts-context-notice" data-notice-tone={props.tone ?? 'info'}>
    <div class="ts-context-copy">
      <strong>{props.title}</strong>
      <Show when={body() != null}><div class="ts-context-body">{body()}</div></Show>
    </div>
    <Show when={action() != null}><div class="ts-context-action">{action()}</div></Show>
  </div>;
}

export function SummaryStrip(props) {
  return <dl class="ts-summary-strip" aria-label={props.label}>
    <For each={props.items}>{item => <div class="ts-summary-item">
      <dt>{item.label}</dt>
      <dd class="ts-summary-value">{item.value}</dd>
      <Show when={item.description}><dd class="ts-summary-description">{item.description}</dd></Show>
    </div>}</For>
  </dl>;
}

export function RecordGroup(props) {
  const initialOpen = props.defaultOpen ?? false;
  return <details class="ts-record-group" open={initialOpen}>
    <summary class="ts-record-summary">
      <span>{props.title}</span>
      <Show when={props.countLabel}><span class="ts-record-count">{props.countLabel}</span></Show>
      <span class="ts-record-toggle-label" aria-hidden="true">
        <span class="ts-record-expand">{props.expandLabel ?? 'Expand'}</span>
        <span class="ts-record-collapse">{props.collapseLabel ?? 'Collapse'}</span>
      </span>
    </summary>
    <div class="ts-record-body">{props.children}</div>
  </details>;
}

export function RecordIdentity(props) {
  return <span class="ts-record-identity">
    <strong>{props.title}</strong>
    <Show when={props.secondary}><span class="ts-record-secondary">{props.secondary}</span></Show>
  </span>;
}

export function DetailGrid(props) {
  const sectionsByKey = createMemo(() => new Map(keysByOccurrence(props.sections, section => section.id)
    .map(({key, item}) => [key, item])));
  return <div class="ts-detail-grid">
    <For each={[...sectionsByKey().keys()]}>{key => {
      // Keep the last section readable until the keyed list disposes it.
      const item = createMemo(previous => sectionsByKey().get(key) ?? previous);
      return <section class="ts-detail-section">
        <Dynamic component={metricHeadingTag(props.headingLevel)} class="ts-detail-heading">{item().title}</Dynamic>
        {item().content}
      </section>;
    }}</For>
  </div>;
}

export { createCollectionCsv } from '../common/ui-collection.js';

export function CollectionToolbar(props) {
  return <div class="ts-collection-toolbar" role="group" aria-label={props.label ?? 'Collection actions'}>
    <Show when={props.groupsId}>{id => <>
      <button type="button" class="ts-button" aria-controls={id()}
        onClick={event => toggleRecordGroups(event.currentTarget, id(), true)}>{props.expandLabel ?? 'Expand all'}</button>
      <button type="button" class="ts-button" aria-controls={id()}
        onClick={event => toggleRecordGroups(event.currentTarget, id(), false)}>{props.collapseLabel ?? 'Collapse all'}</button>
    </>}</Show>
    <Show when={props.csv}>{csv => <button type="button" class="ts-button"
      onClick={event => downloadCollectionCsv(event.currentTarget, csv())}>{props.csvLabel ?? 'Download CSV'}</button>}</Show>
    <Show when={props.print}><button type="button" class="ts-button"
      onClick={event => event.currentTarget.ownerDocument.defaultView.print()}>{props.printLabel ?? 'Print / Save as PDF'}</button></Show>
  </div>;
}

export function Pagination(props) {
  const model = createMemo(() => paginationPages(props.page, props.totalPages));
  let pendingFocus;
  createEffect(() => {
    pendingFocus = restorePaginationFocus(pendingFocus, model()?.current, props.totalPages);
  });

  function select(destination) {
    if (destination !== model().current) props.onPageChange(destination);
  }

  function step(event, destination) {
    pendingFocus = rememberPaginationStep(event.currentTarget, model().current, destination);
    select(destination);
  }

  function cancelStepFocus(event) {
    if (!event.currentTarget.disabled) pendingFocus = null;
  }

  return <Show when={model()}>{active => <nav class="ts-pagination" aria-label={props.label ?? 'Pagination'}>
    <ul>
      <li><button type="button" class="ts-button" disabled={active().current === 1}
        onClick={event => step(event, active().current - 1)} onBlur={cancelStepFocus}>{props.previousLabel ?? 'Previous'}</button></li>
      <For each={active().pages}>{destination =>
        <Show when={destination !== null} fallback={<li class="ts-pagination-gap" aria-hidden="true">…</li>}>
          <li><button type="button" class="ts-button" aria-label={(props.getPageLabel ?? pageLabel)(destination)}
            aria-current={destination === active().current ? 'page' : undefined}
            onClick={() => select(destination)}>{destination}</button></li>
        </Show>
      }</For>
      <li><button type="button" class="ts-button" disabled={active().current === props.totalPages}
        onClick={event => step(event, active().current + 1)} onBlur={cancelStepFocus}>{props.nextLabel ?? 'Next'}</button></li>
    </ul>
  </nav>}</Show>;
}

export function AppliedFilters(props) {
  const filters = createMemo(() => new Map(props.items.map(item => [item.id, item])));
  let pendingFocus;
  createEffect(() => {
    pendingFocus = restoreFilterFocus(pendingFocus, props.items);
  });
  function cancelFocus(event) {
    // An intentional blur can have no related target (e.g. clicking the body).
    // If the button is still mounted, conservatively cancel the request.
    // Do not cancel a null-target blur after the requested DOM removal.
    if (pendingFocus?.button === event.currentTarget && (event.relatedTarget || event.currentTarget.isConnected)) {
      pendingFocus = null;
    }
  }
  return <div class="ts-applied-filters" role="group" aria-label={props.label ?? 'Applied filters'} tabIndex={-1}>
    <Show when={props.items.length}>
      <ul><For each={[...filters().keys()]}>{id => <li>
        <button type="button" class="ts-button ts-filter-chip" aria-label={(props.getRemoveLabel ?? removeFilterLabel)(filters().get(id))}
          onClick={event => {
            pendingFocus = rememberFilterAction(event.currentTarget, props.items, true, id);
            props.onRemove(id);
          }} onBlur={cancelFocus}>
          <span>{filters().get(id).label}</span><span aria-hidden="true">×</span>
        </button>
      </li>}</For></ul>
      <Show when={props.onClear}>{clear =>
        <button type="button" class="ts-button ts-filter-clear"
          onClick={event => {
            pendingFocus = rememberFilterAction(event.currentTarget, props.items, false);
            clear()();
          }} onBlur={cancelFocus}>{props.clearLabel ?? 'Clear all'}</button>
      }</Show>
    </Show>
  </div>;
}
