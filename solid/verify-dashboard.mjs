import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assertStaticParity, clientDocument, documentFor, runClientProof, semanticTree } from './verify-helpers.mjs';

async function verifyServer() {
  const { Dashboard, Metric, Status, Progress, Table } = await import('tesserae/solid');
  const { createComponent } = await import('solid-js');
  const { generateHydrationScript, renderToString } = await import('solid-js/web');
  const { renderPage } = await import('../html/index.js');
  const fixture = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  const worked = fixture('../examples/dashboard.json');
  const producer = fixture('../test/fixtures/foundry/dashboard-producer-export.json');
  const boundary = fixture('../test/fixtures/foundry/dashboard-metrics-table.json');
  const empty = fixture('../test/fixtures/foundry/dashboard-empty-table.json');
  const table = worked.components.find(component => component.type === 'table');
  const rtl = {...worked, lang: 'ar', dir: 'rtl', theme: 'sand', mode: 'dark', density: 'compact', components: [
    {type: 'metric', title: 'Queue', value: 0, unit: 'requests'},
    {type: 'metric', title: 'Previous', state: 'unknown'},
    {...table, rowHeaders: true, description: 'Queue & review'},
    {...table, title: 'Empty', rows: []},
  ]};

  const renderComponent = (component, props) => renderToString(() => createComponent(component, props));
  const render = (model, as, headingLevel) => renderComponent(Dashboard, {model, as, headingLevel});
  for (const model of [worked, producer, boundary, empty, rtl]) {
    const snapshot = JSON.stringify(model);
    const markup = render(model);
    assert.equal(render(model), markup, 'identical server input gives identical output');
    assert.equal(render(model, undefined, 1), markup, 'explicit rank one matches the default');
    assertStaticParity(markup, renderPage(model), model.title);
    assert.equal(JSON.stringify(model), snapshot, 'render does not mutate the model');
  }

  const embed = documentFor(`<main>${render(producer, 'section')}</main>`);
  assert.equal(embed.querySelectorAll('main').length, 1);
  assert.equal(embed.querySelector('main > section').getAttribute('aria-label'), producer.title);
  assert.equal(embed.querySelector('main > section h1').textContent, producer.title);
  assert.equal(embed.querySelector('script'), null);
  for (const level of [2, 3, 4]) {
    const embedded = documentFor(`<main>${render(worked, 'section', level)}</main>`);
    assert.equal(embedded.querySelectorAll('main').length, 1);
    const section = embedded.querySelector('main > section');
    assert.equal(section.getAttribute('aria-label'), worked.title);
    assert.equal(section.querySelector(`h${level}.ts-page-heading`).textContent, worked.title);
    const headings = [...section.querySelectorAll('.ts-card-heading')];
    assert.deepEqual(headings.map(heading => [heading.localName, heading.textContent]),
      worked.components.filter(card => card.type !== 'table').map(card => [`h${level + 1}`, card.title]));
    assert.equal(section.querySelector('caption').textContent, table.title);
  }
  const ar = documentFor(render(rtl));
  assert.equal(ar.querySelector('.ts-value').textContent, '0 requests');
  assert.equal(ar.querySelector('.ts-value[lang=en][dir=ltr]').textContent, 'Unknown');
  assert.equal(ar.querySelector('td[lang=en][dir=ltr]').textContent, 'No records');
  assert.equal(ar.querySelector('th[scope=row]').textContent, 'SYN-41');
  assert.equal(ar.querySelector('[role=region][tabindex="0"]').getAttribute('aria-label'), table.title);

  const metric = renderComponent(Metric, {component: {type: 'metric', title: 'Previous', state: 'missing'}});
  assert.equal(documentFor(metric).querySelector('.ts-value[lang=en][dir=ltr]').textContent, 'Missing');
  const component = {type: 'metric', title: 'Measured', value: 0};
  assert.equal(documentFor(metric).querySelector('h2').textContent, 'Previous');
  for (const headingLevel of [1, 2, 3, 4, 5, 6]) {
    const rendered = documentFor(renderComponent(Metric, {component, headingLevel}));
    const heading = rendered.querySelector(`h${headingLevel}`);
    assert.equal(heading.textContent, 'Measured');
    assert.equal(heading.hasAttribute('class'), false);
    assert.equal(rendered.querySelector('.ts-value').textContent, '0');
  }
  for (const headingLevel of [0, 7, 2.5, '3', null]) {
    assert.throws(() => renderComponent(Metric, {component, headingLevel}),
      {code: 'ERR_TESSERAE_VALIDATION', path: '$.headingLevel'});
  }

  const status = renderComponent(Status, {component: {type: 'status', title: 'Service', label: '<ready>'}});
  assert.equal(documentFor(status).querySelector('[data-tone=neutral]').textContent, '<ready>');
  const progress = renderComponent(Progress, {component: {type: 'progress', title: 'Run', label: 'Jobs', value: 0, max: 10}});
  assert.equal(documentFor(progress).querySelector('label progress').value, 0);
  const emptyTable = renderComponent(Table, {component: empty.components[0], lang: 'en-AU'});
  assert.equal(documentFor(emptyTable).querySelector('tbody td').textContent, 'No records');
  assert.equal(documentFor(emptyTable).querySelector('tbody td').hasAttribute('lang'), false);
  for (const [Card, type] of [[Metric, 'metric'], [Status, 'status'], [Progress, 'progress'], [Table, 'table']]) {
    const component = worked.components.find(component => component.type === type);
    const section = documentFor(renderComponent(Card, {component, lang: 'ar'})).querySelector('section');
    assert.equal(section.getAttribute('lang'), 'ar');
    assert.throws(() => renderComponent(Card, {component, lang: null}),
      {code: 'ERR_TESSERAE_VALIDATION', path: '$.lang'});
  }

  assert.throws(() => render({...worked, kind: 'report'}), {code: 'ERR_TESSERAE_VALIDATION', path: '$.kind'});
  assert.throws(() => render(worked, 'article'), {code: 'ERR_TESSERAE_VALIDATION', path: '$.as'});
  for (const level of [0, 5, 2.5, '2', null]) {
    assert.throws(() => render(worked, 'section', level), {code: 'ERR_TESSERAE_VALIDATION', path: '$.headingLevel'});
  }
  assert.throws(() => render({...worked, components: [{...table, rows: [['short']]}]}),
    {code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].rows[0]'});
  assert.throws(() => render({...worked, components: [{...table, title: 'x'.repeat(8001)}]}),
    {code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].title'});
  runClientProof(import.meta.url, {model: worked, html: render(worked), bootstrap: generateHydrationScript()});
  console.log('Solid server output matches static HTML across five fixtures');
}

async function verifyClient() {
  const payload = JSON.parse(readFileSync(0, 'utf8'));
  const {model} = payload;
  const window = clientDocument(payload);
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate, render} = await import('solid-js/web');
  const {Dashboard, Metric} = await import('tesserae/solid');

  const root = document.getElementById('root');
  const main = root.firstElementChild;
  const firstMetric = main.querySelector('.ts-metric');
  const initialRow = main.querySelector('tbody tr');
  const initialTree = semanticTree(main);
  const [current, replace] = createSignal(model);
  const [pageRank, changePageRank] = createSignal();
  const dispose = hydrate(() => createComponent(Dashboard, {
    get model() { return current(); },
    get headingLevel() { return pageRank(); },
  }), root);
  assert.equal(root.firstElementChild, main, 'hydration keeps the existing main');
  assert.equal(root.querySelector('.ts-metric'), firstMetric, 'hydration keeps existing cards');
  assert.equal(root.querySelector('tbody tr'), initialRow, 'hydration keeps existing rows');
  assert.deepEqual(semanticTree(main), initialTree, 'hydration leaves semantics intact');
  const caption = main.querySelector('caption');
  changePageRank(2);
  assert.equal(main.querySelector('h2.ts-page-heading').textContent, model.title);
  assert.equal(firstMetric.querySelector('h3.ts-card-heading').textContent, model.components[0].title);
  changePageRank(4);
  assert.equal(main.querySelector('h4.ts-page-heading').textContent, model.title);
  assert.equal(firstMetric.querySelector('h5.ts-card-heading').textContent, model.components[0].title);
  assert.equal(root.firstElementChild, main);
  assert.equal(main.querySelector('.ts-metric'), firstMetric);
  assert.equal(main.querySelector('caption'), caption);
  assert.equal(main.querySelector('tbody tr'), initialRow);
  changePageRank(1);
  assert.deepEqual(semanticTree(main), initialTree, 'restoring the default restores native heading markup');

  const table = model.components.find(component => component.type === 'table');
  const progress = model.components.find(component => component.type === 'progress');
  replace({...model, title: 'Review <later>', subtitle: '', lang: 'ar', dir: 'rtl', theme: 'sand', mode: 'dark', components: [
    {type: 'metric', title: 'Waiting', state: 'unknown'},
    {...progress, value: 0, max: 6},
    {...table, title: 'Latest requests', rows: []},
  ]});
  assert.equal(root.firstElementChild, main);
  assert.equal(root.querySelector('.ts-metric'), firstMetric, 'updates reuse equal component types at the same index');
  assert.equal(main.querySelector('h1').textContent, 'Review <later>');
  assert.equal(main.querySelector('header p:not(.ts-eyebrow)'), null);
  assert.equal(main.getAttribute('lang'), 'ar');
  assert.equal(main.getAttribute('dir'), 'rtl');
  assert.equal(main.getAttribute('data-theme'), 'sand');
  assert.equal(main.querySelector('.ts-value[lang=en][dir=ltr]').textContent, 'Unknown');
  assert.equal(main.querySelector('progress').value, 0);
  assert.equal(main.querySelector('progress').max, 6);
  assert.equal(main.querySelector('progress').textContent, '0 / 6');
  assert.equal(main.querySelector('[role=region]').getAttribute('aria-label'), 'Latest requests');
  assert.equal(main.querySelector('tbody td[lang=en][dir=ltr]').textContent, 'No records');

  replace({...model, components: [{...table, rowHeaders: true, rows: table.rows.toReversed()}]});
  assert.deepEqual([...main.querySelectorAll('tbody th[scope=row]')].map(cell => cell.textContent),
    table.rows.toReversed().map(row => row[0]));

  const client = document.getElementById('client');
  const [metric, changeMetric] = createSignal({type: 'metric', title: 'Requests', value: 0});
  const [lang, changeLang] = createSignal();
  const [headingLevel, changeHeadingLevel] = createSignal(3);
  const unmount = render(() => createComponent(Metric, {
    get component() { return metric(); },
    get lang() { return lang(); },
    get headingLevel() { return headingLevel(); },
  }), client);
  assert.equal(client.querySelector('.ts-value').textContent, '0');
  assert.equal(client.querySelector('h3').textContent, 'Requests');
  changeHeadingLevel(4);
  assert.equal(client.querySelector('h3'), null);
  assert.equal(client.querySelector('h4').textContent, 'Requests');
  changeHeadingLevel(undefined);
  assert.equal(client.querySelector('h2').textContent, 'Requests');
  assert.equal(client.firstElementChild.hasAttribute('lang'), false);
  changeMetric({type: 'metric', title: 'Requests', value: 2, unit: '<open>'});
  assert.equal(client.querySelector('.ts-value').textContent, '2 <open>');
  assert.equal(client.querySelector('open'), null);
  changeLang('ar');
  assert.equal(client.firstElementChild.getAttribute('lang'), 'ar');
  changeMetric({type: 'metric', title: 'Requests', state: 'unknown'});
  assert.equal(client.querySelector('.ts-value[lang=en][dir=ltr]').textContent, 'Unknown');
  unmount();
  dispose();
  window.close();
  console.log('Solid hydration reuses server DOM and reactive updates preserve native semantics');
}

if (process.argv[2] === '--client') await verifyClient();
else await verifyServer();
