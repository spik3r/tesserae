import { children, For, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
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
  return <div class="ts-detail-grid">
    <For each={props.sections}>{item => <section class="ts-detail-section">
      <Dynamic component={metricHeadingTag(props.headingLevel)} class="ts-detail-heading">{item.title}</Dynamic>
      {item.content}
    </section>}</For>
  </div>;
}
