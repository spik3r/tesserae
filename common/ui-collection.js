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
