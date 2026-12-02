import { normalizeDashboardComponent, normalizePageModel } from './dashboard.js';
import { heading, invalid, list, text } from './validation.js';

function metadata(component, path) {
  const entries = list(component.entries, 32, `${path}.entries`);
  const title = heading(component.title, `${path}.title`);
  const checkedEntries = entries.map((entry, index) => {
    const entryPath = `${path}.entries[${index}]`;
    if (!entry || typeof entry !== 'object') invalid(TypeError, 'Expected metadata entry', entryPath);
    return {label: heading(entry.label, `${entryPath}.label`), value: heading(entry.value, `${entryPath}.value`)};
  });
  return {type: 'metadata', title, entries: checkedEntries};
}

function groupedTable(component, path) {
  const groups = list(component.groups, 16, `${path}.groups`);
  // Validate shared columns and row-header settings even when there are no groups.
  const base = normalizeDashboardComponent({...component, type: 'table', rows: []}, path);
  let totalRows = 0;
  let totalText = 0;
  const checkedGroups = groups.map((group, groupIndex) => {
    const groupPath = `${path}.groups[${groupIndex}]`;
    if (!group || typeof group !== 'object') invalid(TypeError, 'Expected table group', groupPath);
    const rows = list(group.rows, 200, `${groupPath}.rows`);
    totalRows += rows.length;
    if (totalRows > 200) invalid(RangeError, 'Grouped table exceeds 200 rows', `${path}.groups`);
    // One component has one shared budget across all of its groups.
    for (const [rowIndex, row] of rows.entries()) {
      for (const [cellIndex, cell] of list(row, 8, `${groupPath}.rows[${rowIndex}]`).entries()) {
        if (typeof cell !== 'string') invalid(TypeError, 'Expected plain-text cell', `${groupPath}.rows[${rowIndex}][${cellIndex}]`);
        totalText += cell.length;
        if (totalText > 200000) invalid(RangeError, 'Grouped table text exceeds bounded budget', `${path}.groups`);
      }
    }
    return normalizeDashboardComponent({
      type: 'table',
      title: group.title,
      description: group.description,
      columns: base.columns,
      rows,
      rowHeaders: base.rowHeaders,
    }, groupPath);
  });
  return {type: 'grouped-table', title: base.title, description: base.description, groups: checkedGroups};
}

function section(component, path) {
  return {
    type: 'section',
    title: heading(component.title, `${path}.title`),
    paragraphs: list(component.paragraphs, 16, `${path}.paragraphs`).map((paragraph, index) =>
      text(paragraph, `${path}.paragraphs[${index}]`)),
  };
}

function callout(component, path) {
  return {type: 'callout', title: heading(component.title, `${path}.title`), text: text(component.text, `${path}.text`)};
}

function recommendations(component, path) {
  const items = list(component.items, 32, `${path}.items`);
  let units = 0;
  function bounded(value, fieldPath) {
    const checked = heading(value, fieldPath);
    units += checked.length;
    if (units > 100000) invalid(RangeError, 'Recommendation text exceeds bounded budget', path);
    return checked;
  }
  const title = bounded(component.title, `${path}.title`);
  const checkedItems = items.map((item, index) => {
    const itemPath = `${path}.items[${index}]`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) invalid(TypeError, 'Expected recommendation item', itemPath);
    const result = {
      title: bounded(item.title, `${itemPath}.title`),
      action: bounded(item.action, `${itemPath}.action`),
    };
    for (const key of ['rationale', 'owner', 'status']) {
      if (item[key] !== undefined) result[key] = bounded(item[key], `${itemPath}.${key}`);
    }
    return result;
  });
  return {type: 'recommendations', title, items: checkedItems};
}

const normalizers = {metadata, 'grouped-table': groupedTable, section, callout, recommendations};

export function normalizeReportComponent(component, path = '$') {
  if (component && typeof component === 'object' && typeof component.type === 'string' && Object.hasOwn(normalizers, component.type)) {
    return normalizers[component.type](component, path);
  }
  return normalizeDashboardComponent(component, path);
}

export function normalizeReport(model) {
  return normalizePageModel(model, 'report', normalizeReportComponent);
}
