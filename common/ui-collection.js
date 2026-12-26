function csvField(value) {
  const source = value == null ? '' : String(value);
  const formula = typeof value === 'string' && /^(?:[\t\r\n]|\s*[=+\-@＝＋－＠])/u.test(source);
  return `"${(formula ? "'" + source : source).replaceAll('"', '""')}"`;
}

export function createCollectionCsv(headers, rows) {
  if (!headers.length) throw new TypeError('CSV export requires at least one header');
  const lines = [Array.from(headers, csvField).join(',')];
  for (const row of rows) {
    if (row.length !== headers.length) throw new TypeError('Each CSV row must have the same width as the header');
    lines.push(Array.from(row, csvField).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

export function toggleRecordGroups(control, groupsId, open) {
  const container = control.ownerDocument.getElementById(groupsId);
  for (const group of container?.querySelectorAll('details.ts-record-group') ?? []) group.open = open;
}

export function downloadCollectionCsv(control, {filename, headers, rows}) {
  const document = control.ownerDocument;
  const view = document.defaultView;
  const stem = (filename ?? 'collection').replace(/[/\\\u0000-\u001f\u007f]/gu, '-').trim() || 'collection';
  const link = document.createElement('a');
  link.download = /\.csv$/iu.test(stem) ? stem : `${stem}.csv`;
  const data = createCollectionCsv(headers, rows);
  const url = view.URL.createObjectURL(new view.Blob([data], {type: 'text/csv;charset=utf-8'}));
  link.href = url;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    view.setTimeout(() => view.URL.revokeObjectURL(url), 1000);
  }
}

export function paginationPages(page, totalPages) {
  if (!Number.isSafeInteger(totalPages) || totalPages < 1) return null;
  const current = Number.isSafeInteger(page) ? Math.max(1, Math.min(totalPages, page)) : 1;
  if (totalPages <= 7) {
    return {current, pages: Array.from({length: totalPages}, (_, index) => index + 1)};
  }
  if (current <= 4) return {current, pages: [1, 2, 3, 4, 5, null, totalPages]};
  if (current >= totalPages - 3) {
    return {current, pages: [1, null, totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]};
  }
  return {current, pages: [1, null, current - 1, current, current + 1, null, totalPages]};
}

export function rememberPaginationStep(control, from, destination) {
  return control.ownerDocument.activeElement === control ? {control, from, destination} : null;
}

export function restorePaginationFocus(request, current, totalPages) {
  if (!request || current === undefined) return null;
  const {control, from, destination} = request;
  if (current === from && !control.disabled) return request;
  const {activeElement, body} = control.ownerDocument;
  // Disabling the focused step can move focus to the body before the DOM update finishes.
  // A response can clamp the requested page when the result set has shrunk.
  const accepted = current === Math.min(destination, totalPages);
  if (accepted && control.disabled && (activeElement === control || activeElement === body)) {
    control.closest('.ts-pagination')?.querySelector('button[aria-current="page"]')?.focus({preventScroll: true});
  }
  return null;
}

export function pageLabel(page) {
  return `Page ${page}`;
}

export function removeFilterLabel(filter) {
  return `Remove filter: ${filter.label}`;
}

export function rememberFilterAction(button, items, removingOne, id) {
  if (button.ownerDocument.activeElement !== button) return null;
  return {button, group: button.closest('.ts-applied-filters'), ids: items.map(item => item.id), removingOne, id};
}

export function restoreFilterFocus(request, items) {
  if (!request) return null;
  const {button, group, ids, removingOne, id} = request;
  const {activeElement, body} = button.ownerDocument;
  if (!group?.isConnected || (activeElement !== button && activeElement !== body)) return null;
  const remaining = items.map(item => item.id);
  const accepted = removingOne ? !remaining.includes(id) : !ids.some(key => remaining.includes(key));
  if (!accepted) return activeElement === button ? request : null;
  if (button.isConnected) return null;

  let neighbor;
  if (removingOne) {
    const index = ids.indexOf(id);
    const preferred = [...ids.slice(index + 1), ...ids.slice(0, index).reverse()];
    const neighborId = preferred.find(key => remaining.includes(key));
    const nextIndex = remaining.indexOf(neighborId);
    if (nextIndex >= 0) neighbor = group.querySelectorAll('.ts-filter-chip')[nextIndex];
  }
  (neighbor ?? group).focus({preventScroll: true});
  return null;
}
