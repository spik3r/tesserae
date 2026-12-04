import { createElement as h, useState } from 'react';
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

export function RecordGroup({title, countLabel, defaultOpen = false, children}) {
  const [initialOpen] = useState(defaultOpen);
  return h('details', {className: 'ts-record-group', open: initialOpen},
    h('summary', {className: 'ts-record-summary'},
      h('span', null, title),
      countLabel ? h('span', {className: 'ts-record-count'}, countLabel) : null),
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
