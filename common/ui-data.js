const collate = (left, right) => left < right ? -1 : Number(left > right);

function comparable(value) {
  return typeof value === 'number' && !Number.isFinite(value) ? null : value ?? null;
}

function compare(left, right, descending) {
  if (left === null || right === null) return Number(left === null) - Number(right === null);
  const result = typeof left === typeof right
    ? collate(typeof left === 'string' ? left.toLowerCase() : left, typeof right === 'string' ? right.toLowerCase() : right)
    : collate(typeof left, typeof right);
  return descending ? -result : result;
}

export function tableEntries(rows, columns, getRowId, getRowGroup) {
  if (!columns.length || new Set(columns.map(column => column.id)).size !== columns.length) {
    throw new TypeError('DataTable requires at least one column and unique column IDs');
  }
  const ids = new Set();
  const rowHeader = columns.findIndex(column => column.rowHeader);
  return rows.map((row, index) => {
    const id = getRowId(row);
    if (typeof id !== 'string' || !id || ids.has(id)) throw new TypeError('DataTable requires unique non-empty row IDs');
    ids.add(id);
    const values = columns.map(column => comparable(column.value(row)));
    return {id, index, row, values, label: values[rowHeader] ?? id, group: getRowGroup?.(row)};
  });
}

export function tableSections(entries, columns, query, sort) {
  const term = query.trim().toLowerCase();
  const grouped = new Map();
  for (const entry of entries) {
    if (term && !entry.values.some(value => value !== null && String(value).toLowerCase().includes(term))) continue;
    if (!grouped.has(entry.group)) grouped.set(entry.group, []);
    grouped.get(entry.group).push(entry);
  }
  const column = columns.findIndex(item => item.id === sort?.id && item.sortable);
  return Array.from(grouped, ([name, rows]) => {
    if (column !== -1) {
      rows.sort((a, b) => compare(a.values[column], b.values[column], sort.direction === 'descending') || a.index - b.index);
    }
    return {name, rows};
  });
}

export function tableSearchCount(count, rowCount, manual) {
  if (manual) return count === 1 ? '1 row shown' : `${count} rows shown`;
  return `${count} of ${rowCount} results`;
}

export function hasContent(value) {
  return value != null && typeof value !== 'boolean';
}

export function nextSort(current, id) {
  return {id, direction: current?.id === id && current.direction === 'ascending' ? 'descending' : 'ascending'};
}

export function toggleDetail(current, id) {
  const next = new Set(current);
  if (!next.delete(id)) next.add(id);
  return next;
}

export const viewTitles = Object.freeze({
  loading: 'Loading',
  error: 'Something went wrong',
  empty: 'Nothing to show',
  stale: 'Showing previously loaded data',
});
