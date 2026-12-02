import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

function documentFor(html) {
  return new JSDOM(html).window.document;
}

function semanticTree(element) {
  const attributes = [...element.attributes]
    .filter(({name}) => name !== 'data-hk')
    .map(({name, value}) => [name, name === 'class' ? value.trim() : value])
    .sort(([left], [right]) => left < right ? -1 : Number(left > right));
  const children = [];
  for (const child of element.childNodes) {
    if (child.nodeType === 1) {
      children.push(semanticTree(child));
    } else if (child.nodeType === 3 && !(element.classList.contains('ts-grid') && !child.data.trim())) {
      if (typeof children.at(-1) === 'string') children[children.length - 1] += child.data;
      else children.push(child.data);
    }
  }
  return [element.localName, attributes, children];
}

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
  const render = (model, as) => renderComponent(Dashboard, {model, as});
  for (const model of [worked, producer, boundary, empty, rtl]) {
    const snapshot = JSON.stringify(model);
    const markup = render(model);
    assert.equal(render(model), markup, 'identical server input gives identical output');
    const main = documentFor(markup).querySelector('main');
    const staticMain = documentFor(renderPage(model)).querySelector('main');
    for (const name of ['lang', 'dir', 'data-theme', 'data-mode', 'data-density']) {
      assert.equal(main.getAttribute(name), staticMain.ownerDocument.documentElement.getAttribute(name));
      main.removeAttribute(name);
    }
    assert.deepEqual(semanticTree(main), semanticTree(staticMain), `HTML parity for ${model.title}`);
    assert.equal(JSON.stringify(model), snapshot, 'render does not mutate the model');
  }

  const embed = documentFor(`<main>${render(producer, 'section')}</main>`);
  assert.equal(embed.querySelectorAll('main').length, 1);
  assert.equal(embed.querySelector('main > section').getAttribute('aria-label'), producer.title);
  assert.equal(embed.querySelector('main > section h1').textContent, producer.title);
  assert.equal(embed.querySelector('script'), null);
  const ar = documentFor(render(rtl));
  assert.equal(ar.querySelector('.ts-value').textContent, '0 requests');
  assert.equal(ar.querySelector('.ts-value[lang=en][dir=ltr]').textContent, 'Unknown');
  assert.equal(ar.querySelector('td[lang=en][dir=ltr]').textContent, 'No records');
  assert.equal(ar.querySelector('th[scope=row]').textContent, 'SYN-41');
  assert.equal(ar.querySelector('[role=region][tabindex="0"]').getAttribute('aria-label'), table.title);

  const metric = renderComponent(Metric, {component: {type: 'metric', title: 'Previous', state: 'missing'}});
  assert.equal(documentFor(metric).querySelector('.ts-value[lang=en][dir=ltr]').textContent, 'Missing');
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
  assert.throws(() => render({...worked, components: [{...table, rows: [['short']]}]}),
    {code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].rows[0]'});
  assert.throws(() => render({...worked, components: [{...table, title: 'x'.repeat(8001)}]}),
    {code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].title'});
  const result = spawnSync(process.execPath, ['--conditions=browser', fileURLToPath(import.meta.url), '--client'], {
    input: JSON.stringify({model: worked, html: render(worked), bootstrap: generateHydrationScript()}),
    encoding: 'utf8',
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr || result.stdout);
  console.log(result.stdout.trim());
  console.log('Solid server output matches static HTML across five fixtures');
}

async function verifyClient() {
  const {model, html, bootstrap} = JSON.parse(readFileSync(0, 'utf8'));
  const {window} = new JSDOM(`<!doctype html>${bootstrap}<div id="root">${html}</div><div id="client"></div>`, {
    runScripts: 'outside-only',
  });
  window.eval(window.document.querySelector('script').textContent);
  Object.assign(globalThis, {
    window,
    document: window.document,
    Node: window.Node,
    Element: window.Element,
    HTMLElement: window.HTMLElement,
    _$HY: window._$HY,
  });
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate, render} = await import('solid-js/web');
  const {Dashboard, Metric} = await import('tesserae/solid');

  const root = document.getElementById('root');
  const main = root.firstElementChild;
  const firstMetric = main.querySelector('.ts-metric');
  const initialRow = main.querySelector('tbody tr');
  const initialTree = semanticTree(main);
  const [current, replace] = createSignal(model);
  const dispose = hydrate(() => createComponent(Dashboard, {get model() { return current(); }}), root);
  assert.equal(root.firstElementChild, main, 'hydration keeps the existing main');
  assert.equal(root.querySelector('.ts-metric'), firstMetric, 'hydration keeps existing cards');
  assert.equal(root.querySelector('tbody tr'), initialRow, 'hydration keeps existing rows');
  assert.deepEqual(semanticTree(main), initialTree, 'hydration leaves semantics intact');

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
  const unmount = render(() => createComponent(Metric, {
    get component() { return metric(); },
    get lang() { return lang(); },
  }), client);
  assert.equal(client.querySelector('.ts-value').textContent, '0');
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
