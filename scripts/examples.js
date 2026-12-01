import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {renderPage} from '../html/index.js';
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
 {type:'metadata',title:'Report context',entries:[{label:'Prepared by',value:'Example review team'},{label:'Edition',value:'Demonstration 1'},{label:'Audience',value:'Fictional engineering team'}]},
 {type:'section',title:'01 / Summary',paragraphs:['This invented handover demonstrates reusable presentation components. No operational conclusions are intended.']},
 {type:'callout',title:'Recommendation',text:'Use this as an example of layout, not as evidence of any real system.'},
 {type:'table',title:'Synthetic evidence',description:'Fictional comparison only. Observations are illustrative, not operational evidence.',rowHeaders:true,columns:['Record','Observation','Next step'],rows:[['SAMPLE-1','Example instructions are ambiguous','Clarify the invented wording'],['SAMPLE-2','Example glossary is complete','No change needed']]},
 {type:'grouped-table',title:'Grouped review observations',description:'Each group shares the same column meanings. These are invented records, not findings about a real product.',rowHeaders:true,columns:['Record','Observation','Next step'],groups:[{title:'Example documentation',rows:[['DEMO-A','Synthetic setup instructions need a label','Clarify the example'],['DEMO-B','Sample glossary entry is missing','Write an invented definition']]},{title:'Example packaging',description:'An explicitly reviewed empty demonstration group.',rows:[]}]},
 {type:'recommendations',title:'Suggested demonstration actions',items:[{title:'Clarify sample instructions',action:'Replace the invented ambiguous instruction with a labelled example.',rationale:'Distinguish demonstration content from operational evidence.',owner:'Fictional documentation team',status:'Proposed, not approved'},{title:'Review the fictional glossary',action:'Check example definitions before reusing this template.'}]},
 {type:'section',title:'02 / Method and limits',paragraphs:['All names, records and observations are invented. This renderer does not calculate the truth of a report or run any analysis.']}
];
/** One manifest drives writing and read-only verification of every example. */
export function exampleAssets() {
 const assets = new Map();
 const models = [['dashboard',dashboard],['report',{version:'tesserae/v1',title:'Fictional report',subtitle:'Reusable components, synthetic data',kind:'report',components:report}]];
 for (const [name,model] of models) {
  assets.set(`examples/${name}.json`,JSON.stringify(model,null,2)+'\n');
  for(const theme of ['slate','sand']) assets.set(`examples/generated/${name}-${theme}.html`,renderPage({...model,theme}));
 }
 const rtlReport = JSON.parse(readFileSync(new URL('../examples/rtl-report.json', import.meta.url), 'utf8'));
 for (const theme of ['slate', 'sand']) assets.set(`examples/generated/rtl-report-${theme}.html`, renderPage({...rtlReport, theme}));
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
