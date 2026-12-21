import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {renderPage} from '../html/index.js';
import {diagramDrawing} from '../html/diagram-view.js';
import {pathToFileURL} from 'node:url';
import {galleryAssets} from './gallery.js';
import {articleNavigationAssets} from './article-navigation.js';
const dashboard = {
 version:'tesserae/v1',
 title:'Fictional help-centre support handoff',
 subtitle:'10 September 2026. Two requests from the help-centre update; no other queues are in scope.',
 kind:'dashboard',
 components:[
  {type:'metric',title:'Requests recorded in this handoff',value:2},
  {type:'metric',title:'Escalations awaiting handoff',value:0,description:'The two requests were checked; neither requires escalation.'},
  {type:'metric',title:'Previous shift queue depth',state:'unknown',description:'The previous shift’s count was not available.'},
  {type:'status',title:'Handoff state',label:'Routine follow-up in progress',tone:'warning'},
  {type:'progress',title:'Update verification checklist',label:'Checks completed',value:3,max:5},
  {type:'table',title:'Help-centre request queue',columns:['Request','Follow-up','State'],rows:[
   ['SYN-41','Support lead to confirm the revised opening hours against the approved schedule.','Open'],
   ['SYN-42','Billing-contact link checked against the approved help-centre update.','Complete']
  ]}
 ]
};
const report = [
 {type:'metadata',title:'Report context',entries:[{label:'Prepared by',value:'Support lead'},{label:'Review date',value:'10 September 2026'},{label:'Audience',value:'Incoming support shift'}]},
 {type:'section',title:'01 / Summary',paragraphs:['Two help-centre requests were reviewed; neither requires escalation. Three of five update checks are complete. The opening-hours check is still open; the billing-contact link has been checked.']},
 {type:'callout',title:'Handoff decision',text:'Leave the published opening hours unchanged until the support lead confirms the revised wording against the approved schedule.'},
 {type:'table',title:'Help-centre requests reviewed',description:'Only the two requests from this fictional update are in scope.',rowHeaders:true,columns:['Request','Observation','Next step'],rows:[
  ['SYN-41','Open: revised opening hours have not been confirmed.','Support lead to compare the wording with the approved schedule.'],
  ['SYN-42','Complete: billing-contact link matched the approved update.','Keep the checked link in place.']
 ]},
 {type:'grouped-table',title:'Review evidence by group',description:'Selected completed checks and the escalation review. This is not the full checklist.',rowHeaders:true,columns:['Record','Observation','Next step'],groups:[
  {title:'Completed checks',rows:[['CHECK-01','The billing-contact link matched the approved update (SYN-42).','No follow-up for this check.'],['CHECK-02','Both in-scope requests were assigned a follow-up state.','Carry the open hours check into the next shift.']]},
  {title:'Escalations awaiting handoff',description:'Both requests were checked; neither requires escalation. This verified empty group does not describe the wider queue.',rows:[]}
 ]},
 {type:'recommendations',title:'Actions for the next shift',items:[
  {title:'Confirm the revised opening hours',action:'Compare the proposed wording with the approved schedule and record the outcome on SYN-41.',rationale:'The revised hours should not replace the published hours before verification.',owner:'Support lead',status:'Open'},
  {title:'Recover the previous shift count',action:'Record the prior queue depth if the handoff log is available; otherwise leave it unknown.'}
 ]},
 {type:'section',title:'02 / Method and limits',paragraphs:['This fictional review covers only the two requests from the help-centre update. Previous-shift queue depth was not available and is not a measured zero. The renderer presents supplied observations; it does not verify them.']}
];
/** One manifest drives writing and read-only verification of every example. */
export function exampleAssets() {
 const assets = new Map();
 const models = [['dashboard',dashboard],['report',{version:'tesserae/v1',title:'Fictional help-centre support handoff report',subtitle:'Decision and evidence for the two requests reviewed on 10 September 2026.',kind:'report',components:report}]];
 for (const [name,model] of models) {
  assets.set(`examples/${name}.json`,JSON.stringify(model,null,2)+'\n');
  for(const theme of ['slate','sand']) assets.set(`examples/generated/${name}-${theme}.html`,renderPage({...model,theme}));
 }
 const rtlReport = JSON.parse(readFileSync(new URL('../examples/rtl-report.json', import.meta.url), 'utf8'));
 for (const theme of ['slate', 'sand']) assets.set(`examples/generated/rtl-report-${theme}.html`, renderPage({...rtlReport, theme}));
 const foundryExport = new URL('../test/fixtures/foundry/dashboard-producer-export.json', import.meta.url);
 const foundryDashboard = JSON.parse(readFileSync(foundryExport, 'utf8'));
 assets.set('examples/generated/foundry-metrics-tables.html', renderPage(foundryDashboard));
 for (const name of ['chart-view', 'process-view']) {
  const view = new URL(`../test/fixtures/foundry/${name}.json`, import.meta.url);
  assets.set(`examples/generated/foundry-${name}.html`, renderPage(JSON.parse(readFileSync(view, 'utf8'))));
 }

 // Both dashboard previews use the same recorded chart data.
 const chart = JSON.parse(readFileSync(new URL('../test/fixtures/foundry/chart-view.json', import.meta.url), 'utf8'));
 for (const [name, theme, mode] of [['dark', 'slate', 'dark'], ['foundry', 'foundry', 'auto']]) {
  assets.set(`examples/generated/foundry-chart-${name}.html`,
    renderPage({...chart, category: '', theme, mode, density: 'compact'}));
 }
 const swimlane = JSON.parse(readFileSync(new URL('../examples/foundry/swimlane-view.json', import.meta.url), 'utf8'));
 assets.set('examples/generated/foundry-swimlane.svg', diagramDrawing(swimlane.components[0]).svg + '\n');

 for (const [name,html] of galleryAssets()) assets.set(`examples/generated/gallery/${name}`,html);
 for (const [name,html] of articleNavigationAssets()) assets.set(`examples/generated/article-navigation/${name}`,html);
 return assets;
}

export function writeExamples() {
 for (const [name,content] of exampleAssets()) {
  const path = new URL(`../${name}`, import.meta.url);
  mkdirSync(new URL('.',path),{recursive:true});
  writeFileSync(path,content);
 }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) writeExamples();
