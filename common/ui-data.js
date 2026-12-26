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
    const header = values[rowHeader];
    const label = typeof header === 'string' && !header.trim() ? id : header ?? id;
    return {id, index, row, values, label, group: getRowGroup?.(row)};
  });
}

export function activeTableSort(columns, sort) {
  if (sort?.direction !== 'ascending' && sort?.direction !== 'descending') return null;
  return columns.some(column => column.id === sort.id && column.sortable) ? sort : null;
}

export function tableSections(entries, columns, query, sort, manualSort) {
  const term = query.trim().toLowerCase();
  const groups = new Map();
  const sections = [];
  for (const entry of entries) {
    if (term && !entry.values.some(value => value !== null && String(value).toLowerCase().includes(term))) continue;
    const section = manualSort ? sections.at(-1) : groups.get(entry.group);
    if (section && section.name === entry.group) {
      section.rows.push(entry);
    } else {
      const next = {name: entry.group, rows: [entry]};
      sections.push(next);
      if (!manualSort) groups.set(entry.group, next);
    }
  }
  const column = manualSort ? -1 : columns.findIndex(item => item.id === sort?.id && item.sortable);
  if (column !== -1) {
    for (const {rows} of sections) {
      rows.sort((a, b) => compare(a.values[column], b.values[column], sort.direction === 'descending') || a.index - b.index);
    }
  }
  return sections;
}

// A manual group label can repeat in separate runs. Reuse each previous run
// once when a row survives in that group; do not key by its first row or position.
export function matchRuns(sections, previous) {
  if (!sections) return null;
  const byId = new Map();
  let next = previous?.next ?? 0;
  const candidates = sections.map(({name, rows}) => [...new Set(rows.flatMap(({id}) => {
    const run = previous?.byId.get(id);
    return run && run.name === name ? [run.key] : [];
  }))]);
  const assigned = new Map();
  const owners = new Map();

  // Preserve the old first-row preference when there is no contention.
  for (const [index, keys] of candidates.entries()) {
    const key = keys.find(key => !owners.has(key));
    if (key !== undefined) {
      assigned.set(index, key);
      owners.set(key, index);
    }
  }

  // A free run may be reachable by reassigning a chain of already matched
  // sections. Search only overlap edges (at most one per surviving row);
  // visit each run and section once per unmatched root, without recursion.
  const exhausted = new Set();
  for (const [root, keys] of candidates.entries()) {
    if (assigned.has(root) || !keys.length) continue;
    const queue = [root];
    const visited = new Set(queue);
    const viaKey = new Map();
    let free;
    for (let offset = 0; offset < queue.length && free === undefined; offset++) {
      const index = queue[offset];
      for (const key of candidates[index]) {
        if (exhausted.has(key) || viaKey.has(key)) continue;
        viaKey.set(key, index);
        const owner = owners.get(key);
        if (owner === undefined) {
          free = key;
          break;
        }
        if (!visited.has(owner)) {
          visited.add(owner);
          queue.push(owner);
        }
      }
    }
    if (free === undefined) {
      // All reachable keys are owned by sections whose alternatives lead
      // back into this closed set (or a previously exhausted set). No later
      // augmenting path can pass through it to a free run, so its owners
      // cannot change. Avoid searching this saturated component again.
      for (const key of viaKey.keys()) exhausted.add(key);
      continue;
    }
    // Flip the alternating path, giving one more section its original run.
    while (free !== undefined) {
      const index = viaKey.get(free);
      const old = assigned.get(index);
      assigned.set(index, free);
      owners.set(free, index);
      free = old;
    }
  }

  const keys = sections.map(({name, rows}, index) => {
    const key = assigned.get(index) ?? next++;
    const run = {name, key};
    for (const {id} of rows) byId.set(id, run);
    return `run:${key}`;
  });
  return {sections, byId, keys, next};
}

export function tableSearchCount(count, rowCount, manual) {
  if (manual) return count === 1 ? '1 row shown' : `${count} rows shown`;
  return `${count} of ${rowCount} results`;
}

export function tableSelectionState(sections, selected, isRowSelectable) {
  const ids = new Set();
  let count = 0;
  for (const {rows} of sections) {
    for (const {id, row} of rows) {
      if (isRowSelectable && !isRowSelectable(row)) continue;
      ids.add(id);
      if (selected.has(id)) count++;
    }
  }
  return {ids, checked: count > 0 && count === ids.size, mixed: count > 0 && count < ids.size};
}

export function changeTableSelection(selected, ids, checked) {
  const next = new Set(selected);
  for (const id of ids) {
    if (checked) next.add(id);
    else next.delete(id);
  }
  return [...next];
}

export function tableRowSelectionLabel(selection, entry) {
  const label = String(entry.label);
  return selection.getRowLabel?.(entry.row, label) ?? `Select ${label}`;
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
