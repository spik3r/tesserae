// Experimental source-only adapter for trusted tesserae/v1 dashboard models.
import { themes, modes, densities, directions } from '../common/options.js';

const absent = Object.freeze({missing: 'Missing', unknown: 'Unknown', 'not-applicable': 'Not applicable'});
function requireShape(ok, path) {
  if (!ok) throw new TypeError(`Unsupported pilot model shape at ${path}`);
}
function text(value, path, nonempty = false) {
  requireShape(typeof value === 'string' && (!nonempty || value.trim()), path);
  return value;
}
function optional(value, path) {
  return value === undefined ? '' : text(value, path);
}
function choice(value, choices, path) {
  requireShape(choices.includes(value), path);
  return value;
}
function list(value, max, path) {
  requireShape(Array.isArray(value) && value.length <= max, path);
  for (let i = 0; i < value.length; i++) requireShape(Object.hasOwn(value, i), `${path}[${i}]`);
  return value;
}
function record(value, path) {
  requireShape(value && typeof value === 'object' && !Array.isArray(value), path);
  return value;
}

export function createDashboard(h) {
  if (typeof h !== 'function') throw new TypeError('Provide React.createElement');
  const components = {
    metric(c, title, path, english) {
      const state = choice(c.state ?? 'value', ['value', ...Object.keys(absent)], `${path}.state`);
      const unit = optional(c.unit, `${path}.unit`);
      const description = optional(c.description, `${path}.description`);
      requireShape(state === 'value' ? Number.isFinite(c.value) : c.value === undefined, `${path}.value`);
      return [
        h('h2', {key: 'title'}, title),
        h('p', {key: 'value', className: 'ts-value', ...(state === 'value' ? {} : english)},
          state === 'value' ? String(c.value) : absent[state],
          state === 'value' && unit ? ' ' : null,
          state === 'value' && unit ? h('small', null, unit) : null),
        description ? h('p', {key: 'description'}, description) : null,
      ];
    },
    status(c, title, path) {
      const tone = choice(c.tone ?? 'neutral', ['neutral', 'positive', 'warning', 'negative'], `${path}.tone`);
      return [
        h('h2', {key: 'title'}, title),
        h('p', {key: 'status', className: 'ts-status', 'data-tone': tone}, text(c.label, `${path}.label`, true)),
      ];
    },
    progress(c, title, path) {
      requireShape(Number.isFinite(c.max) && c.max > 0, `${path}.max`);
      requireShape(Number.isFinite(c.value) && c.value >= 0 && c.value <= c.max, `${path}.value`);
      const range = `${c.value} / ${c.max}`;
      return [
        h('h2', {key: 'title'}, title),
        h('label', {key: 'label'}, text(c.label, `${path}.label`, true), h('progress', {max: c.max, value: c.value}, range)),
        h('p', {key: 'range'}, range),
      ];
    },
    table(c, title, path, english) {
      const cols = list(c.columns, 8, `${path}.columns`);
      requireShape(cols.length > 0, `${path}.columns`);
      const rows = list(c.rows, 200, `${path}.rows`);
      const rowHeaders = c.rowHeaders === undefined ? false : c.rowHeaders;
      requireShape(typeof rowHeaders === 'boolean', `${path}.rowHeaders`);
      const description = optional(c.description, `${path}.description`);
      const headers = cols.map((col, i) => h('th', {key: i, scope: 'col'}, text(col, `${path}.columns[${i}]`, true)));
      const body = rows.map((row, i) => {
        const rowPath = `${path}.rows[${i}]`;
        requireShape(list(row, 8, rowPath).length === cols.length, rowPath);
        return h('tr', {key: i}, row.map((cell, j) => {
          const rowHeader = rowHeaders && j === 0;
          return h(rowHeader ? 'th' : 'td', rowHeader ? {scope: 'row', key: j} : {key: j},
            text(cell, `${rowPath}[${j}]`, rowHeader));
        }));
      });
      return h('div', {className: 'ts-table-scroll', role: 'region', tabIndex: 0, 'aria-label': title},
        h('table', null,
          h('caption', null, title, description ? ' ' : null,
            description ? h('span', {className: 'ts-table-description'}, description) : null),
          h('thead', null, h('tr', null, headers)),
          h('tbody', null, body.length ? body : h('tr', null, h('td', {colSpan: cols.length, ...english}, 'No records')))));
    },
  };
  const classes = {metric: 'ts-card ts-metric', status: 'ts-card', progress: 'ts-card', table: 'ts-card ts-wide'};
  return function Dashboard({model}) {
    record(model, '$');
    requireShape(model.version === 'tesserae/v1', '$.version');
    choice(model.kind ?? 'dashboard', ['dashboard'], '$.kind');
    const theme = choice(model.theme ?? 'slate', themes, '$.theme');
    const mode = choice(model.mode ?? 'auto', modes, '$.mode');
    const density = choice(model.density ?? 'comfortable', densities, '$.density');
    const lang = model.lang === undefined ? 'en' : text(model.lang, '$.lang', true);
    try { Intl.getCanonicalLocales(lang); } catch { requireShape(false, '$.lang'); }
    const dir = model.dir === undefined ? undefined : choice(model.dir, directions, '$.dir');
    const english = /^en(?:-|$)/i.test(lang) ? {} : {lang: 'en', dir: 'ltr'};
    const title = text(model.title, '$.title', true);
    const subtitle = optional(model.subtitle, '$.subtitle');
    const cards = list(model.components, 64, '$.components').map((component, i) => {
      const path = `$.components[${i}]`;
      const c = record(component, path);
      requireShape(typeof c.type === 'string' && Object.hasOwn(components, c.type), `${path}.type`);
      return h('section', {key: i, className: classes[c.type]}, components[c.type](c, text(c.title, `${path}.title`, true), path, english));
    });
    return h('main', {className: 'ts-page ts-dashboard', lang, dir, 'data-theme': theme, 'data-mode': mode, 'data-density': density},
      h('header', {className: 'ts-header'},
        h('p', {className: 'ts-eyebrow', ...(model.category == null ? english : {})},
          text(model.category ?? 'Synthetic demonstration', '$.category')),
        h('h1', null, title), subtitle ? h('p', null, subtitle) : null),
      h('div', {className: 'ts-grid'}, cards),
      h('footer', model.footer == null ? english : null, text(model.footer ?? 'Synthetic demonstration data. Not operational evidence.', '$.footer')));
  };
}
