export function createReportRenderers(h, table) {
  function section({title, paragraphs}, _english, attributes) {
    return h('section', {className: 'ts-card ts-wide', ...attributes},
      h('h2', null, title),
      paragraphs.map((paragraph, index) => h('p', {key: index}, paragraph)));
  }

  function callout({title, text}, _english, attributes) {
    return h('aside', {className: 'ts-card ts-callout ts-wide', ...attributes},
      h('h2', null, title),
      h('p', null, text));
  }

  function metadata({title, entries}, english, attributes) {
    return h('section', {className: 'ts-card ts-wide', ...attributes},
      h('h2', null, title),
      h('dl', {className: 'ts-metadata'}, entries.map(({label, value}, index) =>
        h('div', {key: index}, h('dt', null, label), h('dd', null, value)))),
      entries.length === 0 ? h('p', english, 'No metadata') : null);
  }

  function groupedTable({title, description, groups}, english, attributes) {
    return h('section', {className: 'ts-card ts-wide ts-table-group', ...attributes},
      h('h2', null, title),
      description ? h('p', null, description) : null,
      groups.length ? groups.map((group, index) => table(group, english, {key: index})) : h('p', english, 'No groups'));
  }

  function recommendations({title, items}, english, attributes) {
    const orderedItems = items.map((item, index) => {
      const details = [['owner', 'Owner'], ['status', 'Status']]
        .filter(([field]) => item[field] !== undefined)
        .map(([field, label]) => h('div', {key: field}, h('dt', english, label), h('dd', null, item[field])));
      return h('li', {key: index},
        h('h3', null, item.title),
        h('p', null, item.action),
        item.rationale ? h('p', null, h('strong', english, 'Rationale:'), ` ${item.rationale}`) : null,
        details.length ? h('dl', {className: 'ts-metadata'}, details) : null);
    });
    return h('section', {className: 'ts-card ts-wide', ...attributes},
      h('h2', null, title),
      orderedItems.length ? h('ol', {className: 'ts-recommendations'}, orderedItems) : h('p', english, 'No recommendations supplied'));
  }

  return {section, callout, metadata, 'grouped-table': groupedTable, recommendations};
}
