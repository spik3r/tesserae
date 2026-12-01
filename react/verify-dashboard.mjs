// Optional, explicit proof. Do not import this from the dependency-free test suite.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {isAbsolute} from 'node:path';
import {renderPage} from '../html/index.js';
import {createDashboard} from './dashboard.js';

const [flag, manifest, ...rest] = process.argv.slice(2);
if (flag !== '--deps-manifest' || !manifest || !isAbsolute(manifest) || rest.length) {
  throw new TypeError('Usage: node react/verify-dashboard.mjs --deps-manifest /absolute/path/to/trusted/package.json');
}
JSON.parse(readFileSync(manifest, 'utf8'));
const supplied = createRequire(manifest);
const versions = ['react', 'react-dom'].map(name => supplied(`${name}/package.json`).version);
assert.deepEqual(versions, ['19.3.0', '19.3.0'], 'Use the exact React and ReactDOM pilot pair');
const React = supplied('react');
const {renderToString} = supplied('react-dom/server');
const Dashboard = createDashboard(React.createElement);
const render = model => renderToString(React.createElement(Dashboard, {model}));
const fixture = JSON.parse(readFileSync(new URL('../examples/dashboard.json', import.meta.url), 'utf8'));
const snapshot = JSON.stringify(fixture);
function project(markup) {
  const reactBoundariesRemoved = markup.replaceAll('<!-- -->', '');
  const main = reactBoundariesRemoved.match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
  assert.ok(main, 'one dashboard main landmark is required');
  assert.equal((markup.match(/<main\b/g) || []).length, 1);
  return main[1].replace(/>\s+</g, '><');
}
const html = render(fixture);
assert.equal(project(html), project(renderPage(fixture)), 'dashboard semantic markup and source order match static HTML');
assert.match(html, /<main\b[^>]+data-theme="slate"[^>]+data-mode="auto"[^>]+data-density="comfortable"/);
assert.match(html, /<h2>Escalations awaiting handoff<\/h2><p class="ts-value">0<\/p>/);
assert.match(html, /<h2>Previous shift queue depth<\/h2><p class="ts-value">Unknown<\/p>/);
assert.match(html, /<label>Checks completed<progress max="5" value="3">3 \/ 5<\/progress><\/label>/);
assert.match(html, /role="region" tabindex="0" aria-label="Help-centre request queue"/);
assert.match(html, /<caption>Help-centre request queue<\/caption>/);
assert.match(html, /<th scope="col">Request<\/th>/);
assert.ok(html.indexOf('SYN-41') < html.indexOf('SYN-42'));
const table = fixture.components.find(c => c.type === 'table');
const rowFixture = {...fixture, components: [{...table, rowHeaders: true}]};
assert.match(render(rowFixture), /<th scope="row">SYN-41<\/th>/);
assert.equal(project(render(rowFixture)), project(renderPage(rowFixture)));
const rtlEmpty = {...fixture, lang: 'ar', dir: 'rtl', theme: 'sand', mode: 'dark', density: 'compact',
  components: [{...table, description: 'Queue & review', rows: []}]};
const rtl = render(rtlEmpty);
assert.match(rtl, /<main\b[^>]+lang="ar"[^>]+dir="rtl"[^>]+data-theme="sand"[^>]+data-mode="dark"[^>]+data-density="compact"/);
assert.match(rtl, /<td colSpan="3" lang="en" dir="ltr">No records<\/td>/i);
assert.equal(project(rtl).replaceAll('colSpan=', 'colspan='), project(renderPage(rtlEmpty)));
const literal = {...fixture, title: '<draft> & notes'};
assert.match(render(literal), /<h1>&lt;draft&gt; &amp; notes<\/h1>/);
assert.throws(() => render({...fixture, components: [{type: 'section', title: 'Unsupported', paragraphs: []}]}),
  /Unsupported pilot model shape at \$\.components\[0\]\.type/);
assert.throws(() => render({...fixture, version: 'unrecognised'}), /Unsupported pilot model shape at \$\.version/);
assert.throws(() => render({...fixture, components: [{...table, rows: [['wrong width']]}]}), /rows\[0\]/);
assert.throws(() => render({...fixture, components: [{type: 'metric', title: 'Unmeasured', state: 'unknown', value: 0}]}), /\.value/);
assert.equal(JSON.stringify(fixture), snapshot, 'fixture is unchanged');
console.log(`PASS: Node ${process.version}, React ${versions[0]}, ReactDOM ${versions[1]}: dashboard, native semantics, refusal controls and SSR parity.`);
