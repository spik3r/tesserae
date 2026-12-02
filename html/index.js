/** Static presentation primitives. Strings are text, never trusted markup. */
import { readFileSync } from 'node:fs';
import { normalizeDashboardComponent, pageOptions, pageCopy, englishAttributes } from '../common/dashboard.js';
import { heading as validateHeading, invalid, list, text as validateText } from '../common/validation.js';

const css = readFileSync(new URL('./tesserae.css', import.meta.url), 'utf8');
function escape(value) {
  return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function text(value, path) { return escape(validateText(value, path)); }
function heading(value, path) { return escape(validateHeading(value, path)); }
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
  const checked = normalizeDashboardComponent(component, path);
  const {description, columns, rows, rowHeaders} = checked;
  const title = escape(checked.title);
  const body = rows.map(row => `<tr>${row.map((cell, index) => rowHeaders && index === 0
    ? `<th scope="row">${escape(cell)}</th>`
    : `<td>${escape(cell)}</td>`).join('')}</tr>`).join('');
  return `<section class="ts-card ts-wide"><div class="ts-table-scroll" role="region" tabindex="0" aria-label="${title}"><table><caption>${title}${description ? ` <span class="ts-table-description">${escape(description)}</span>` : ''}</caption><thead><tr>${columns.map(column => `<th scope="col">${escape(column)}</th>`).join('')}</tr></thead><tbody>${body || `<tr><td colspan="${columns.length}"${english}>No records</td></tr>`}</tbody></table></div></section>`;
}
function metadata(c, english = '', path) {
  const entries = list(c.entries, 32, `${path}.entries`);
  return `<section class="ts-card ts-wide"><h2>${heading(c.title, `${path}.title`)}</h2><dl class="ts-metadata">${entries.map((entry, index) => {
    if (!entry || typeof entry !== 'object') invalid(TypeError, 'Expected metadata entry', `${path}.entries[${index}]`);
    return `<div><dt>${heading(entry.label, `${path}.entries[${index}].label`)}</dt><dd>${heading(entry.value, `${path}.entries[${index}].value`)}</dd></div>`;
  }).join('')}</dl>${entries.length ? '' : `<p${english}>No metadata</p>`}</section>`;
}
function groupedTable(c, english = '', path) {
  const groups = list(c.groups, 16, `${path}.groups`);
  // One component has one shared budget, not a multiplied per-group allowance.
  let totalRows = 0, totalText = 0;
  // Validate the shared table contract even when there are no groups.
  table({...c, type: 'table', rows: []}, english, path);
  const rendered = groups.map((group, groupIndex) => {
    const groupPath = `${path}.groups[${groupIndex}]`;
    if (!group || typeof group !== 'object') invalid(TypeError, 'Expected table group', groupPath);
    const rows = list(group.rows, 200, `${groupPath}.rows`);
    totalRows += rows.length;
    if (totalRows > 200) invalid(RangeError, 'Grouped table exceeds 200 rows', `${path}.groups`);
    for (const [rowIndex, row] of rows.entries()) {
      for (const [cellIndex, cell] of list(row, 8, `${groupPath}.rows[${rowIndex}]`).entries()) {
        if (typeof cell !== 'string') invalid(TypeError, 'Expected plain-text cell', `${groupPath}.rows[${rowIndex}][${cellIndex}]`);
        totalText += cell.length;
        if (totalText > 200000) invalid(RangeError, 'Grouped table text exceeds bounded budget', `${path}.groups`);
      }
    }
    return table({type: 'table', title: group.title, description: group.description, columns: c.columns, rows, rowHeaders: c.rowHeaders}, english, groupPath);
  }).join('');
  return `<section class="ts-card ts-wide ts-table-group"><h2>${heading(c.title, `${path}.title`)}</h2>${c.description ? `<p>${text(c.description, `${path}.description`)}</p>` : ''}${rendered || `<p${english}>No groups</p>`}</section>`;
}
function section(c, english = '', path) {
  return `<section class="ts-card ts-wide"><h2>${heading(c.title, `${path}.title`)}</h2>${list(c.paragraphs, 16, `${path}.paragraphs`).map((p, index)=>`<p>${text(p, `${path}.paragraphs[${index}]`)}</p>`).join('')}</section>`;
}
function callout(c, english = '', path) {
  return `<aside class="ts-card ts-callout ts-wide"><h2>${heading(c.title, `${path}.title`)}</h2><p>${text(c.text, `${path}.text`)}</p></aside>`;
}
function recommendations(c, english = '', path) {
  const items = list(c.items, 32, `${path}.items`);
  let units = 0;
  const bounded = (value, fieldPath) => {
    const escaped = heading(value, fieldPath);
    units += value.length;
    if (units > 100000) invalid(RangeError, 'Recommendation text exceeds bounded budget', path);
    return escaped;
  };
  const title = bounded(c.title, `${path}.title`);
  const body = items.map((item, index) => {
    const itemPath = `${path}.items[${index}]`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) invalid(TypeError, 'Expected recommendation item', itemPath);
    const title = bounded(item.title, `${itemPath}.title`);
    const action = bounded(item.action, `${itemPath}.action`);
    const rationale = item.rationale === undefined ? '' : `<p><strong${english}>Rationale:</strong> ${bounded(item.rationale, `${itemPath}.rationale`)}</p>`;
    const details = ['owner', 'status'].filter(key => item[key] !== undefined).map(key =>
      `<div><dt${english}>${key === 'owner' ? 'Owner' : 'Status'}</dt><dd>${bounded(item[key], `${itemPath}.${key}`)}</dd></div>`).join('');
    return `<li><h3>${title}</h3><p>${action}</p>${rationale}${details ? `<dl class="ts-metadata">${details}</dl>` : ''}</li>`;
  }).join('');
  return `<section class="ts-card ts-wide"><h2>${title}</h2>${items.length ? `<ol class="ts-recommendations">${body}</ol>` : `<p${english}>No recommendations supplied</p>`}</section>`;
}
const renderers = {metric,status,progress,table,section,callout,metadata,'grouped-table':groupedTable,recommendations};
/** Render a plain-text presentation model into a complete inert HTML document. */
export function renderPage(model) {
  const {theme, mode, density, kind, lang, dir} = pageOptions(model);
  const direction = dir === undefined ? '' : ` dir="${dir}"`;
  // Built-in labels remain English; caller text inherits the document language.
  const english = englishAttributes(lang).lang ? ' lang="en" dir="ltr"' : '';
  if (model.subtitle !== undefined) validateText(model.subtitle, '$.subtitle');
  let renderedBytes = 0;
  const components = list(model.components, 64, '$.components').map((c, index) => {
    const path = `$.components[${index}]`;
    if (!c || typeof c !== 'object') invalid(TypeError, 'Unsupported component', path);
    if (typeof c.type !== 'string' || !Object.hasOwn(renderers, c.type)) invalid(TypeError, 'Unsupported component', `${path}.type`);
    const output = renderers[c.type](c, english, path);
    renderedBytes += Buffer.byteLength(output);
    if (renderedBytes > 1024 * 1024) invalid(RangeError, 'Rendered page exceeds 1 MiB', '$');
    return output;
  }).join('\n');
  const {title, category, footer, defaultCategory, defaultFooter} = pageCopy(model);
  const html = `<!doctype html><html lang="${lang}"${direction} data-theme="${theme}" data-mode="${mode}" data-density="${density}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><style>${css}</style></head><body><main class="ts-page ts-${kind}"><header class="ts-header"><p class="ts-eyebrow"${defaultCategory ? english : ''}>${escape(category)}</p><h1>${escape(title)}</h1>${model.subtitle ? `<p>${text(model.subtitle, '$.subtitle')}</p>` : ''}</header><div class="ts-grid">${components}</div><footer${defaultFooter ? english : ''}>${escape(footer)}</footer></main></body></html>\n`;
  if (Buffer.byteLength(html) > 1024 * 1024) invalid(RangeError, 'Rendered page exceeds 1 MiB', '$');
  return html;
}
export const componentTypes = Object.freeze(Object.keys(renderers));
