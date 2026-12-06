import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {renderPage} from '../html/index.js';
const load=name=>JSON.parse(readFileSync(new URL(`./fixtures/foundry/${name}.json`,import.meta.url),'utf8'));
const names=['dashboard-metrics-table','dashboard-empty-table','dashboard-producer-export'];
// Keys export.go emitted at the pinned commit (see fixtures README); subtitle is omitted when empty.
const required=['category','components','footer','kind','title','version'];
const optional=['subtitle'];

test('Foundry fixtures have the pinned top-level keys',()=>{
 for(const name of names){
  const keys=Object.keys(load(name)).sort();
  assert.deepEqual(keys.filter(k=>!optional.includes(k)),required,name);
  assert.ok(keys.every(k=>required.includes(k)||optional.includes(k)),name);
 }
 assert.ok('subtitle' in load('dashboard-metrics-table'));
});

test('Foundry export renders, escapes content and keeps component order',()=>{
 const model=load('dashboard-metrics-table');
 const html=renderPage(model);
 assert.equal(html,renderPage(model));
 assert.doesNotMatch(html,/<script/);
 assert.match(html,/&lt;script&gt;not markup&lt;\/script&gt;/);
 assert.match(html,/Synthetic &lt;example&gt; dashboard/);
 const at=['<caption>Records<','<h2>Count</h2>','<h2>Ratio</h2>'].map(s=>html.indexOf(s));
 assert.ok(at.every(i=>i>=0),String(at));
 assert.deepEqual([...at].sort((a,b)=>a-b),at);
});

test('Foundry empty-rows table renders the empty state',()=>{
 assert.match(renderPage(load('dashboard-empty-table')),/No records/);
});

test('renderer rejects a component type Foundry does not export',()=>{
 const model=load('dashboard-empty-table');
 model.components=[{type:'bar',title:'Chart'}];
 assert.throws(()=>renderPage(model),{code:'ERR_TESSERAE_VALIDATION',path:'$.components[0].type'});
});

test('pinned Foundry-produced bytes preserve order, values and escaping through the CLI',()=>{
 const fixture=fileURLToPath(new URL('./fixtures/foundry/dashboard-producer-export.json',import.meta.url));
 const cli=fileURLToPath(new URL('../bin/tesserae.js',import.meta.url));
 const model=load('dashboard-producer-export');
 // These reviewer-owned values do not come from either renderer or the source model at runtime.
 assert.equal(model.version,'tesserae/v1');
 assert.deepEqual(model.components,[
  {type:'table',title:'Records',columns:['Weight','Item'],rows:[['1.25','A <script> & only text'],['0','Empty']]},
  {type:'metric',title:'Ratio',value:0.375,description:'Synthetic measurement'},
  {type:'metric',title:'Count',value:0},
 ],'producer contract preserves layout order, selected columns and literal values');
 const {error,status,stderr,stdout}=spawnSync(process.execPath,[cli,fixture],{encoding:'utf8',timeout:10000});
 assert.ifError(error);
 assert.equal(status,0,stderr);
 assert.equal(stderr,'');
 assert.match(stdout,/<h1>Synthetic &lt;example&gt; dashboard<\/h1>/);
 // Assert the rendered order independently of the producer fixture and renderer.
 const records=/<table><caption>Records<\/caption>([\s\S]*?)<\/table>/.exec(stdout)?.[1];
 assert.ok(records,'Records table must be present');
 assert.match(records,/<th scope="col">Weight<\/th><th scope="col">Item<\/th>/);
 const rows=/<tbody>([\s\S]*?)<\/tbody>/.exec(records)?.[1];
 assert.equal(rows,
  '<tr><td>1.25</td><td>A &lt;script&gt; &amp; only text</td></tr>'+
  '<tr><td>0</td><td>Empty</td></tr>',
  'Records table must keep the reviewed row order, values and escaping');
 assert.match(stdout,/<h2>Ratio<\/h2><p class="ts-value">0\.375<\/p><p>Synthetic measurement<\/p>/,
  'Ratio must keep its reviewed value and description');
 assert.match(stdout,/<h2>Count<\/h2><p class="ts-value">0<\/p>/);
 assert.doesNotMatch(stdout,/<script\b/i);
 const marks=['<caption>Records<','<h2>Ratio</h2>','<h2>Count</h2>'].map(mark=>stdout.indexOf(mark));
 assert.ok(marks[0]>=0 && marks[0]<marks[1] && marks[1]<marks[2],'HTML order must match the source layout');
});
