import { themes, modes, densities, layouts, directions } from './options.js';
import { choice, heading, invalid, language, list, text } from './validation.js';

const metricLabels = Object.freeze({missing: 'Missing', unknown: 'Unknown', 'not-applicable': 'Not applicable'});

function optionalText(value, path) {
  return value === undefined ? undefined : text(value, path);
}

function metric(component, path) {
  const state = choice(component.state ?? 'value', ['value', 'missing', 'unknown', 'not-applicable'], `${path}.state`);
  const unit = optionalText(component.unit, `${path}.unit`);
  const description = optionalText(component.description, `${path}.description`);
  const {value} = component;
  if (state === 'value') {
    if (!Number.isFinite(value)) invalid(TypeError, 'Metric needs finite numeric value', `${path}.value`);
  } else if (value !== undefined) {
    invalid(TypeError, 'Non-value metric cannot carry a value', `${path}.value`);
  }
  return {
    type: 'metric',
    title: heading(component.title, `${path}.title`),
    state,
    value,
    displayValue: state === 'value' ? String(value) : metricLabels[state],
    unit,
    description,
  };
}

function status(component, path) {
  const tone = choice(component.tone ?? 'neutral', ['neutral', 'positive', 'warning', 'negative'], `${path}.tone`);
  return {
    type: 'status',
    title: heading(component.title, `${path}.title`),
    tone,
    label: heading(component.label, `${path}.label`),
  };
}

function progress(component, path) {
  const {max, value} = component;
  if (!Number.isFinite(max) || max <= 0) {
    invalid(TypeError, 'Invalid progress range; max must be positive and finite', `${path}.max`);
  }
  if (!Number.isFinite(value) || value < 0 || value > max) {
    invalid(TypeError, 'Invalid progress range; value must be finite and between 0 and max', `${path}.value`);
  }
  return {
    type: 'progress',
    title: heading(component.title, `${path}.title`),
    label: heading(component.label, `${path}.label`),
    max,
    value,
  };
}

function table(component, path, maxColumns = 8, maxCellUnits = 200000) {
  const description = optionalText(component.description, `${path}.description`);
  const columns = list(component.columns, maxColumns, `${path}.columns`);
  if (!columns.length) invalid(TypeError, 'Table needs columns', `${path}.columns`);
  const rows = list(component.rows, 200, `${path}.rows`);
  const rowHeaders = component.rowHeaders === undefined ? false : component.rowHeaders;
  if (typeof rowHeaders !== 'boolean') invalid(TypeError, 'rowHeaders must be boolean', `${path}.rowHeaders`);

  // Measure the combined budget before checking each cell's text and heading.
  let cellUnits = 0;
  for (const [rowIndex, row] of rows.entries()) {
    const rowPath = `${path}.rows[${rowIndex}]`;
    if (list(row, maxColumns, rowPath).length !== columns.length) invalid(TypeError, 'Table row width mismatch', rowPath);
    for (const [index, cell] of row.entries()) {
      if (typeof cell !== 'string') invalid(TypeError, 'Expected plain-text cell', `${rowPath}[${index}]`);
      cellUnits += cell.length;
      if (cellUnits > maxCellUnits) invalid(RangeError, 'Table text exceeds bounded budget', `${path}.rows`);
    }
  }
  const checkedRows = rows.map((row, rowIndex) => row.map((cell, index) => {
    const check = rowHeaders && index === 0 ? heading : text;
    return check(cell, `${path}.rows[${rowIndex}][${index}]`);
  }));
  const title = heading(component.title, `${path}.title`);
  return {
    type: 'table',
    title,
    description,
    columns: columns.map((column, index) => heading(column, `${path}.columns[${index}]`)),
    rows: checkedRows,
    rowHeaders,
  };
}

export function normalizeViewTable(component, path) {
  // Foundry accepts 200 rows, 12 columns and up to 120 bytes of text per cell.
  return table(component, path, 12, 200 * 12 * 120);
}

const normalizers = {metric, status, progress, table};

export function normalizeDashboardComponent(component, path = '$') {
  if (!component || typeof component !== 'object') invalid(TypeError, 'Unsupported component', path);
  if (typeof component.type !== 'string' || !Object.hasOwn(normalizers, component.type)) {
    invalid(TypeError, 'Unsupported component', `${path}.type`);
  }
  return normalizers[component.type](component, path);
}

export function pageOptions(model, supportedLayouts = layouts) {
  if (!model || typeof model !== 'object') invalid(TypeError, 'Expected tesserae/v1', '$');
  if (model.version !== 'tesserae/v1') invalid(TypeError, 'Expected tesserae/v1', '$.version');
  const theme = choice(model.theme ?? 'slate', themes, '$.theme');
  const mode = choice(model.mode ?? 'auto', modes, '$.mode');
  const density = choice(model.density ?? 'comfortable', densities, '$.density');
  const kind = choice(model.kind ?? 'dashboard', supportedLayouts, '$.kind');
  const lang = language(model.lang === undefined ? 'en' : model.lang, '$.lang');
  const dir = model.dir === undefined ? undefined : choice(model.dir, directions, '$.dir');
  return {theme, mode, density, kind, lang, dir};
}

export function pageCopy(model) {
  const title = heading(model.title, '$.title');
  const defaultCategory = model.category == null;
  const category = text(model.category ?? 'Synthetic demonstration', '$.category');
  const defaultFooter = model.footer == null;
  const footer = text(model.footer ?? 'Synthetic demonstration data. Not operational evidence.', '$.footer');
  return {title, category, footer, defaultCategory, defaultFooter};
}

export function englishAttributes(lang) {
  return /^en(?:-|$)/i.test(lang) ? {} : {lang: 'en', dir: 'ltr'};
}

export function normalizePageModel(model, kind, normalizeComponent) {
  const options = pageOptions(model, [kind]);
  const subtitle = optionalText(model.subtitle, '$.subtitle');
  const components = list(model.components, 64, '$.components').map((component, index) =>
    normalizeComponent(component, `$.components[${index}]`));
  return {version: 'tesserae/v1', ...options, ...pageCopy(model), subtitle, components};
}

export function normalizeDashboard(model) {
  return normalizePageModel(model, 'dashboard', normalizeDashboardComponent);
}
