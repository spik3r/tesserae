import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assertStaticParity, clientDocument, documentFor, runClientProof, semanticTree } from './verify-helpers.mjs';

const fixture = name => JSON.parse(readFileSync(new URL(`../examples/${name}.json`, import.meta.url), 'utf8'));

async function verifyServer() {
  const {Callout, GroupedTable, Metadata, Recommendations, Report, Section} = await import('tesserae/solid');
  const {createComponent} = await import('solid-js');
  const {generateHydrationScript, renderToString} = await import('solid-js/web');
  const {renderPage} = await import('../html/index.js');
  const render = (Component, props) => renderToString(() => createComponent(Component, props));
  const worked = fixture('report');
  const rtl = {...worked, lang: 'ar', dir: 'rtl', theme: 'sand', mode: 'dark', density: 'compact'};
  for (const model of [worked, rtl, fixture('rtl-report'), fixture('remediation-snapshot-a'), fixture('remediation-snapshot-b')]) {
    const snapshot = JSON.stringify(model);
    const markup = render(Report, {model});
    assert.equal(render(Report, {model}), markup, 'same report model produces the same server output');
    assert.equal(render(Report, {model, headingLevel: 1}), markup, 'explicit rank one matches the default');
    assertStaticParity(markup, renderPage(model), model.title);
    assert.equal(JSON.stringify(model), snapshot, 'render does not mutate the model');
  }

  const document = documentFor(render(Report, {model: rtl}));
  assert.deepEqual([...document.querySelectorAll('.ts-table-group [role=region]')].map(node => node.getAttribute('aria-label')),
    ['Completed checks', 'Escalations awaiting handoff']);
  assert.equal(document.querySelector('.ts-table-group caption').textContent, 'Completed checks');
  assert.equal(document.querySelector('.ts-table-group th[scope=row]').textContent, 'CHECK-01');
  assert.equal(document.querySelector('.ts-table-group td[lang=en][dir=ltr]').textContent, 'No records');
  assert.equal(document.querySelector('.ts-recommendations strong[lang=en][dir=ltr]').textContent, 'Rationale:');
  assert.deepEqual([...document.querySelectorAll('.ts-recommendations dt[lang=en][dir=ltr]')].map(node => node.textContent),
    ['Owner', 'Status']);
  for (const level of [2, 3, 4]) {
    const embedded = documentFor(render(Report, {model: worked, as: 'section', headingLevel: level})).querySelector('section.ts-report');
    assert.equal(embedded.getAttribute('aria-label'), worked.title);
    assert.equal(embedded.querySelector(`h${level}.ts-page-heading`).textContent, worked.title);
    assert.deepEqual([...embedded.querySelectorAll('.ts-card-heading')].map(heading => [heading.localName, heading.textContent]),
      worked.components.filter(card => card.type !== 'table').map(card => [`h${level + 1}`, card.title]));
    assert.deepEqual([...embedded.querySelectorAll('.ts-item-heading')].map(heading => [heading.localName, heading.textContent]),
      worked.components.find(card => card.type === 'recommendations').items.map(item => [`h${level + 2}`, item.title]));
    assert.equal(embedded.querySelector('.ts-table-group caption').textContent, 'Completed checks');
  }

  const text = '<img src=x onerror="ignored"> & <script>literal</script>';
  const literals = {...rtl, title: text, components: [
    {type: 'section', title: text, paragraphs: [text]},
    {type: 'callout', title: text, text},
    {type: 'metadata', title: text, entries: [{label: text, value: text}]},
    {type: 'grouped-table', title: text, description: text, columns: [text], rowHeaders: true,
      groups: [{title: text, description: text, rows: [[text]]}]},
    {type: 'recommendations', title: text, items: [{title: text, action: text, rationale: text, owner: text, status: text}]},
  ]};
  const markup = render(Report, {model: literals});
  assertStaticParity(markup, renderPage(literals), 'literal entity input');
  assert.equal(documentFor(markup).querySelector('img, script'), null);
  assert.equal(documentFor(markup).querySelector('.ts-table-group [role=region]').getAttribute('aria-label'), text);
  const shifted = documentFor(render(Report, {model: literals, as: 'section', headingLevel: 4}));
  assert.equal(shifted.querySelector('img, script'), null);
  for (const heading of shifted.querySelectorAll('.ts-page-heading, .ts-card-heading, .ts-item-heading')) {
    assert.equal(heading.textContent, text);
  }

  for (const [Card, type, tag] of [
    [Section, 'section', 'section'], [Callout, 'callout', 'aside'], [Metadata, 'metadata', 'section'],
    [GroupedTable, 'grouped-table', 'section'], [Recommendations, 'recommendations', 'section'],
  ]) {
    const component = worked.components.find(component => component.type === type);
    const element = documentFor(render(Card, {component, lang: 'ar'})).body.firstElementChild;
    assert.equal(element.localName, tag);
    assert.equal(element.getAttribute('lang'), 'ar');
    assert.equal(element.querySelector('h2').textContent, component.title);
    assert.throws(() => render(Card, {component, lang: null}), {code: 'ERR_TESSERAE_VALIDATION', path: '$.lang'});
  }

  const metadata = {type: 'metadata', title: 'Context', entries: [{label: 'Recorded by', value: null}]};
  assert.throws(() => render(Report, {model: {...worked, components: [metadata]}}),
    {code: 'ERR_TESSERAE_VALIDATION', path: '$.components[0].entries[0].value'});
  const group = {type: 'grouped-table', title: 'Evidence', columns: ['Record'], groups: [
    {title: 'Observed', rows: Array.from({length: 200}, () => ['Draft'])},
    {title: 'Pending', rows: [['Extra row']]},
  ]};
  assert.throws(() => render(GroupedTable, {component: group}),
    {name: 'RangeError', code: 'ERR_TESSERAE_VALIDATION', path: '$.groups'});
  const item = {title: 'Review', action: 'a'.repeat(8000), rationale: 'b'.repeat(8000)};
  assert.throws(() => render(Recommendations, {component: {type: 'recommendations', title: 'Actions', items: Array(7).fill(item)}}),
    {name: 'RangeError', code: 'ERR_TESSERAE_VALIDATION', path: '$'});
  assert.throws(() => render(Report, {model: {...worked, kind: undefined}}),
    {code: 'ERR_TESSERAE_VALIDATION', path: '$.kind'});
  assert.throws(() => render(Report, {model: worked, headingLevel: 5}),
    {code: 'ERR_TESSERAE_VALIDATION', path: '$.headingLevel'});

  const headingLevel = 3;
  runClientProof(import.meta.url, {model: worked, headingLevel, html: render(Report, {model: worked, headingLevel}),
    bootstrap: generateHydrationScript()});
  console.log('Solid report server output matches static HTML across five report fixtures and literal-text input');
}

async function verifyClient() {
  const payload = JSON.parse(readFileSync(0, 'utf8'));
  const {model, headingLevel} = payload;
  const window = clientDocument(payload);
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const {Report} = await import('tesserae/solid');

  const root = window.document.getElementById('root');
  const main = root.querySelector('main.ts-report');
  const definition = main.querySelector('dl.ts-metadata dd');
  const groupedRow = main.querySelector('.ts-table-group tbody tr');
  const recommendation = main.querySelector('.ts-recommendations li');
  const pageHeading = main.querySelector('h3.ts-page-heading');
  const itemHeading = recommendation.querySelector('h5.ts-item-heading');
  assert.ok(pageHeading);
  assert.ok(itemHeading);
  const tree = semanticTree(main);
  const [current, replace] = createSignal(model);
  const [pageRank, changePageRank] = createSignal(headingLevel);
  const dispose = hydrate(() => createComponent(Report, {
    get model() { return current(); },
    get headingLevel() { return pageRank(); },
  }), root);
  assert.equal(root.firstElementChild, main);
  assert.equal(main.querySelector('dl.ts-metadata dd'), definition);
  assert.equal(main.querySelector('.ts-table-group tbody tr'), groupedRow);
  assert.equal(main.querySelector('.ts-recommendations li'), recommendation);
  assert.equal(main.querySelector('h3.ts-page-heading'), pageHeading);
  assert.equal(recommendation.querySelector('h5.ts-item-heading'), itemHeading);
  assert.deepEqual(semanticTree(main), tree);
  changePageRank(4);
  assert.equal(main.querySelector('h4.ts-page-heading').textContent, pageHeading.textContent);
  assert.equal(recommendation.querySelector('h6.ts-item-heading').textContent, itemHeading.textContent);
  assert.equal(main.querySelector('.ts-table-group tbody tr'), groupedRow);
  changePageRank(undefined);
  assert.equal(main.querySelector('h1').textContent, model.title);
  assert.equal(recommendation.querySelector('h3').textContent, itemHeading.textContent);
  assert.equal(main.querySelector('.ts-page-heading, .ts-card-heading, .ts-item-heading'), null);

  const emptyComponents = model.components.map(component => {
    if (component.type === 'metadata') return {...component, entries: []};
    if (component.type === 'grouped-table') return {...component, groups: []};
    if (component.type === 'recommendations') return {...component, items: []};
    return component;
  });
  replace({...model, lang: 'ar', dir: 'rtl', components: emptyComponents});
  assert.equal(root.firstElementChild, main);
  assert.equal(main.getAttribute('dir'), 'rtl');
  assert.deepEqual([...main.querySelectorAll('.ts-grid > .ts-card > p[lang=en][dir=ltr]')].map(node => node.textContent),
    ['No metadata', 'No groups', 'No recommendations supplied']);
  assert.equal(main.querySelector('.ts-table-group table, .ts-recommendations'), null);

  const populated = model.components.map(component => {
    if (component.type === 'metadata') return {...component, entries: [{label: 'Owner', value: '<team>'}]};
    if (component.type === 'grouped-table') return {...component, groups: component.groups.toReversed()};
    if (component.type === 'recommendations') return {...component, items: [{title: 'Review', action: 'Check the records'}]};
    return component;
  });
  replace({...model, components: populated});
  assert.equal(main.querySelector('dl.ts-metadata dd').textContent, '<team>');
  assert.equal(main.querySelector('team'), null);
  assert.deepEqual([...main.querySelectorAll('.ts-table-group [role=region]')].map(node => node.getAttribute('aria-label')),
    ['Escalations awaiting handoff', 'Completed checks']);
  assert.equal(main.querySelector('.ts-recommendations li h3').textContent, 'Review');
  assert.equal(main.querySelector('.ts-recommendations strong, .ts-recommendations dl'), null);
  dispose();
  window.close();
  console.log('Solid report hydration reuses server DOM and updates nested report cards');
}

if (process.argv[2] === '--client') await verifyClient();
else await verifyServer();
