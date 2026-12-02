import { englishAttributes, normalizeDashboard, normalizeDashboardComponent } from '../common/dashboard.js';
import { normalizeReport, normalizeReportComponent } from '../common/report.js';
import { choice, invalid, language, metricHeadingTag } from '../common/validation.js';
import { createReportRenderers } from './report.js';

export function createPresentationComponents(h) {
  if (typeof h !== 'function') throw new TypeError('Provide React.createElement');

  function metric(component, english, attributes, headingTag = 'h2') {
    const {title, state, displayValue, unit, description} = component;
    return h('section', {className: 'ts-card ts-metric', ...attributes},
      h(headingTag, null, title),
      h('p', {className: 'ts-value', ...(state === 'value' ? null : english)},
        displayValue,
        state === 'value' && unit ? ' ' : null,
        state === 'value' && unit ? h('small', null, unit) : null),
      description ? h('p', null, description) : null);
  }

  function status(component, _english, attributes) {
    const {title, tone, label} = component;
    return h('section', {className: 'ts-card', ...attributes},
      h('h2', null, title),
      h('p', {className: 'ts-status', 'data-tone': tone}, label));
  }

  function progress(component, _english, attributes) {
    const {title, label, max, value} = component;
    const range = `${value} / ${max}`;
    return h('section', {className: 'ts-card', ...attributes},
      h('h2', null, title),
      h('label', null, label, h('progress', {max, value}, range)),
      h('p', null, range));
  }

  function table(component, english, attributes) {
    const {title, columns, rows, rowHeaders, description} = component;
    // Cards and rows have no local state. Their position is the model's ordering contract.
    const headers = columns.map((column, index) => h('th', {key: index, scope: 'col'}, column));
    const body = rows.map((row, index) => h('tr', {key: index}, row.map((cell, cellIndex) => {
      if (rowHeaders && cellIndex === 0) return h('th', {key: cellIndex, scope: 'row'}, cell);
      return h('td', {key: cellIndex}, cell);
    })));
    return h('section', {className: 'ts-card ts-wide', ...attributes},
      h('div', {className: 'ts-table-scroll', role: 'region', tabIndex: 0, 'aria-label': title},
        h('table', null,
          h('caption', null, title, description ? ' ' : null,
            description ? h('span', {className: 'ts-table-description'}, description) : null),
          h('thead', null, h('tr', null, headers)),
          h('tbody', null, body.length ? body : h('tr', null,
            h('td', {colSpan: columns.length, ...english}, 'No records'))))));
  }

  const renderers = {metric, status, progress, table, ...createReportRenderers(h, table)};

  function renderPage(normalize, {model, as = 'main'}) {
    const landmark = choice(as, ['main', 'section'], '$.as');
    const page = normalize(model);
    const english = englishAttributes(page.lang);
    const cards = page.components.map((component, index) =>
      renderers[component.type](component, english, {key: index}));
    return h(landmark, {
      className: `ts-page ts-${page.kind}`,
      lang: page.lang,
      dir: page.dir,
      'aria-label': landmark === 'section' ? page.title : undefined,
      'data-theme': page.theme,
      'data-mode': page.mode,
      'data-density': page.density,
    },
      h('header', {className: 'ts-header'},
        h('p', {className: 'ts-eyebrow', ...(page.defaultCategory ? english : null)}, page.category),
        h('h1', null, page.title),
        page.subtitle ? h('p', null, page.subtitle) : null),
      h('div', {className: 'ts-grid'}, cards),
      h('footer', page.defaultFooter ? english : null, page.footer));
  }

  function Dashboard(props) { return renderPage(normalizeDashboard, props); }
  function Report(props) { return renderPage(normalizeReport, props); }

  function renderComponent({component, lang}, type, normalize = normalizeDashboardComponent, headingTag) {
    const normalized = normalize(component);
    if (normalized.type !== type) invalid(TypeError, `Expected a ${type} component`, '$.type');
    const locale = lang === undefined ? undefined : language(lang, '$.lang');
    return renderers[type](normalized, englishAttributes(locale), {lang: locale}, headingTag);
  }

  function Metric(props) { return renderComponent(props, 'metric', normalizeDashboardComponent, metricHeadingTag(props.headingLevel)); }
  function Status(props) { return renderComponent(props, 'status'); }
  function Progress(props) { return renderComponent(props, 'progress'); }
  function Table(props) { return renderComponent(props, 'table'); }
  function Section(props) { return renderComponent(props, 'section', normalizeReportComponent); }
  function Callout(props) { return renderComponent(props, 'callout', normalizeReportComponent); }
  function Metadata(props) { return renderComponent(props, 'metadata', normalizeReportComponent); }
  function GroupedTable(props) { return renderComponent(props, 'grouped-table', normalizeReportComponent); }
  function Recommendations(props) { return renderComponent(props, 'recommendations', normalizeReportComponent); }

  return {Dashboard, Report, Metric, Status, Progress, Table, Section, Callout, Metadata, GroupedTable, Recommendations};
}

// Keep the experimental direct-source entry point usable with a supplied React runtime.
export function createDashboard(h) {
  return createPresentationComponents(h).Dashboard;
}
