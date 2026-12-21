/** Static presentation primitives. Strings are text, never trusted markup. */
import { readFileSync } from 'node:fs';
import { normalizeDashboardComponent, normalizeViewTable, pageOptions, pageCopy, englishAttributes } from '../common/dashboard.js';
import { invalid, list, text as validateText } from '../common/validation.js';
import { escape } from './escape.js';
import { viewRenderers } from './views.js';
import { normalizeReportComponent } from '../common/report.js';

const css = readFileSync(new URL('./tesserae.css', import.meta.url), 'utf8');
const viewCss = readFileSync(new URL('./views.css', import.meta.url), 'utf8');
function metric(component, english = '', path) {
  const {title, state, displayValue, unit, description} = normalizeDashboardComponent(component, path);
  return `<section class="ts-card ts-metric"><h2>${escape(title)}</h2><p class="ts-value"${state === 'value' ? '' : english}>${displayValue}${state === 'value' && unit ? ` <small>${escape(unit)}</small>` : ''}</p>${description ? `<p>${escape(description)}</p>` : ''}</section>`;
}
function status(component, english = '', path) {
  const {title, tone, label} = normalizeDashboardComponent(component, path);
  return `<section class="ts-card"><h2>${escape(title)}</h2><p class="ts-status" data-tone="${tone}">${escape(label)}</p></section>`;
}
function progress(component, english = '', path) {
  const {title, label, max, value} = normalizeDashboardComponent(component, path);
  return `<section class="ts-card"><h2>${escape(title)}</h2><label>${escape(label)}<progress max="${max}" value="${value}">${value} / ${max}</progress></label><p>${value} / ${max}</p></section>`;
}
function table(component, english = '', path) {
  return tableMarkup(normalizeDashboardComponent(component, path), english);
}
function tableMarkup({title: tableTitle, description, columns, rows, rowHeaders}, english) {
  const title = escape(tableTitle);
  const body = rows.map(row => `<tr>${row.map((cell, index) => rowHeaders && index === 0
    ? `<th scope="row">${escape(cell)}</th>`
    : `<td>${escape(cell)}</td>`).join('')}</tr>`).join('');
  return `<section class="ts-card ts-wide"><div class="ts-table-scroll" role="region" tabindex="0" aria-label="${title}"><table><caption>${title}${description ? ` <span class="ts-table-description">${escape(description)}</span>` : ''}</caption><thead><tr>${columns.map(column => `<th scope="col">${escape(column)}</th>`).join('')}</tr></thead><tbody>${body || `<tr><td colspan="${columns.length}"${english}>No records</td></tr>`}</tbody></table></div></section>`;
}
function metadata(component, english, path) {
  const {title, entries} = normalizeReportComponent(component, path);
  return `<section class="ts-card ts-wide"><h2>${escape(title)}</h2><dl class="ts-metadata">${entries.map(({label, value}) =>
    `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>${entries.length ? '' : `<p${english}>No metadata</p>`}</section>`;
}
function groupedTable(component, english, path) {
  const {title, description, groups} = normalizeReportComponent(component, path);
  const rendered = groups.map(group => tableMarkup(group, english)).join('');
  return `<section class="ts-card ts-wide ts-table-group"><h2>${escape(title)}</h2>${description ? `<p>${escape(description)}</p>` : ''}${rendered || `<p${english}>No groups</p>`}</section>`;
}
function section(component, english, path) {
  const {title, paragraphs} = normalizeReportComponent(component, path);
  return `<section class="ts-card ts-wide"><h2>${escape(title)}</h2>${paragraphs.map(paragraph =>
    `<p>${escape(paragraph)}</p>`).join('')}</section>`;
}
function callout(component, english, path) {
  const {title, text} = normalizeReportComponent(component, path);
  return `<aside class="ts-card ts-callout ts-wide"><h2>${escape(title)}</h2><p>${escape(text)}</p></aside>`;
}
function recommendations(component, english, path) {
  const {title, items} = normalizeReportComponent(component, path);
  const body = items.map(item => {
    const rationale = item.rationale === undefined ? '' : `<p><strong${english}>Rationale:</strong> ${escape(item.rationale)}</p>`;
    const details = ['owner', 'status'].filter(key => item[key] !== undefined).map(key =>
      `<div><dt${english}>${key === 'owner' ? 'Owner' : 'Status'}</dt><dd>${escape(item[key])}</dd></div>`).join('');
    return `<li><h3>${escape(item.title)}</h3><p>${escape(item.action)}</p>${rationale}${details ? `<dl class="ts-metadata">${details}</dl>` : ''}</li>`;
  }).join('');
  return `<section class="ts-card ts-wide"><h2>${escape(title)}</h2>${items.length ? `<ol class="ts-recommendations">${body}</ol>` : `<p${english}>No recommendations supplied</p>`}</section>`;
}
const renderers = {metric,status,progress,table,section,callout,metadata,'grouped-table':groupedTable,recommendations};
/** Render a plain-text presentation model into a complete inert HTML document. */
export function renderPage(model) {
  const visual = model?.version === 'tesserae/view/v1';
  const foundryTheme = visual && model.theme === 'foundry';
  // The Foundry palette belongs to static views. Legacy and framework themes share their existing contract.
  const options = visual ? {...model, version: 'tesserae/v1', theme: foundryTheme ? 'slate' : model.theme} : model;
  const {theme, mode, density, kind, lang, dir} = pageOptions(options);
  const pageTheme = foundryTheme ? 'foundry' : theme;
  const documentCSS = visual ? css + viewCss : css;
  const direction = dir === undefined ? '' : ` dir="${dir}"`;
  // Built-in labels remain English; caller text inherits the document language.
  const english = englishAttributes(lang).lang ? ' lang="en" dir="ltr"' : '';
  const subtitle = model.subtitle === undefined ? undefined : validateText(model.subtitle, '$.subtitle');
  let renderedBytes = 0;
  const cards = list(model.components, 64, '$.components').map((c, index) => {
    const path = `$.components[${index}]`;
    if (!c || typeof c !== 'object') invalid(TypeError, 'Unsupported component', path);
    const added = visual && typeof c.type === 'string' && Object.hasOwn(viewRenderers, c.type);
    if (!added && (typeof c.type !== 'string' || !Object.hasOwn(renderers, c.type))) invalid(TypeError, 'Unsupported component', `${path}.type`);
    let output;
    if (added) output = viewRenderers[c.type](c, path, escape, index, english);
    else if (visual && c.type === 'table') output = tableMarkup(normalizeViewTable(c, path), english);
    else output = renderers[c.type](c, english, path);
    renderedBytes += Buffer.byteLength(output);
    if (renderedBytes > 1024 * 1024) invalid(RangeError, 'Rendered page exceeds 1 MiB', '$');
    return output;
  });
  const components = visual && model.rowSizes !== undefined
    ? visualRows(cards, model.rowSizes)
    : `<div class="ts-grid">${cards.join('\n')}</div>`;
  const {title, category, footer, defaultCategory, defaultFooter} = pageCopy(model);
  const eyebrow = visual && !category ? '' : `<p class="ts-eyebrow"${defaultCategory ? english : ''}>${escape(category)}</p>`;
  const html = `<!doctype html><html lang="${lang}"${direction} data-theme="${pageTheme}" data-mode="${mode}" data-density="${density}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><style>${documentCSS}</style></head><body><main class="ts-page ts-${kind}${visual ? ' ts-view-page' : ''}"><header class="ts-header">${eyebrow}<h1>${escape(title)}</h1>${subtitle ? `<p>${escape(subtitle)}</p>` : ''}</header>${components}<footer${defaultFooter ? english : ''}>${escape(footer)}</footer></main></body></html>\n`;
  if (Buffer.byteLength(html) > 1024 * 1024) invalid(RangeError, 'Rendered page exceeds 1 MiB', '$');
  return html;
}
function visualRows(cards, sizes) {
  const rows = list(sizes, 12, '$.rowSizes');
  if (rows.some(size => !Number.isInteger(size) || size < 1 || size > 4) ||
      rows.reduce((sum, size) => sum + size, 0) !== cards.length) {
    invalid(TypeError, 'Expected one layout position per component', '$.rowSizes');
  }
  let start = 0;
  return rows.map(size => {
    const row = cards.slice(start, start + size);
    start += size;
    return `<div class="ts-view-row" style="--ts-columns:${size}">${row.join('\n')}</div>`;
  }).join('');
}

export const componentTypes = Object.freeze(Object.keys(renderers));
