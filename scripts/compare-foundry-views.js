import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { diagramDrawing } from '../html/diagram-view.js';
import { renderPage } from '../html/index.js';

const fixture = fileURLToPath(new URL('../test/fixtures/foundry/dashboard-producer-source.json', import.meta.url));
const cases = [
  {id: 'bar-line-dashboard', label: 'Bar and line dashboard', source: 'modeling/diagram/examples/ops-dashboard.json', native: 'dashboard.html'},
  {id: 'sales-dashboard', label: 'Sales dashboard', source: 'modeling/diagram/examples/sales-dashboard.json', native: 'dashboard.html'},
  {id: 'metrics-tables', label: 'Metrics and tables dashboard', source: fixture, native: 'dashboard.html'},
  {id: 'basic-flowchart', label: 'Basic flowchart', source: 'modeling/diagram/examples/flowchart-basic.json', native: 'diagram.svg'},
  {id: 'swimlane-flowchart', label: 'Swimlane flowchart', source: 'modeling/diagram/examples/flowchart-swimlane.json', native: 'diagram.svg'},
  {id: 'workflow', label: 'Workflow diagram', source: 'modeling/diagram/examples/flowchart-workflow.json', native: 'diagram.svg'},
  {id: 'code-flowchart', label: 'Code flowchart', source: 'modeling/diagram/examples/flowchart-code.json', native: 'diagram.svg'},
  {id: 'bpmn', label: 'BPMN order process', source: 'modeling/diagram/examples/order.json', native: 'diagram.svg', bpmn: true},
  {id: 'bpmn-parallel', label: 'BPMN parallel branches', source: 'modeling/diagram/examples/parallel.json', native: 'diagram.svg', bpmn: true},
  {id: 'bpmn-rework', label: 'BPMN rework loop', source: 'modeling/diagram/examples/rework.json', native: 'diagram.svg', bpmn: true},
  {id: 'architecture', label: 'Architecture diagram', source: 'templates/diagrams/architecture.json', native: 'diagram.svg'},
  {id: 'sequence', label: 'UML sequence diagram', source: 'modeling/diagram/examples/checkout-sequence.json', native: 'diagram.svg'},
  {id: 'class', label: 'UML class diagram', source: 'modeling/diagram/examples/orders-class.json', native: 'diagram.svg'},
];

const dashboardThemes = {
  slate: {label: 'Tesserae dark', mode: 'dark', file: 'tesserae.html'},
  foundry: {label: 'Foundry palette', mode: 'auto', file: 'tesserae-foundry.html'},
};

const css = `
*{box-sizing:border-box}body{margin:0;background:#eff4f8;color:#182e42;font:1rem/1.5 system-ui,sans-serif}
main{max-width:116rem;margin:auto;padding:clamp(1rem,3vw,2.5rem)}
h1{font-size:clamp(1.6rem,3.3vw,2.35rem);margin:0 0 .35rem}
p{color:#435970;margin:0 0 1.25rem}
a{color:#174d77;text-underline-offset:.15em;font-weight:650}
a:focus-visible,iframe:focus-visible{outline:3px solid #176da2;outline-offset:-3px}
nav{margin-bottom:1rem}.comparison-nav{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem 1rem;margin-bottom:1rem}
.comparison-nav nav{margin:0}.theme-links{display:flex;gap:.4rem;align-items:center;flex-wrap:wrap}
.theme-links a{padding:.3rem .65rem;border:1px solid #afc1d4;border-radius:.45rem;background:white;font-size:.875rem}
.theme-links a[aria-current=page]{background:#174d77;color:white;text-decoration:none}.views,.catalogue{display:grid;gap:1rem}
.views{grid-template-columns:repeat(2,minmax(0,1fr))}
.catalogue{grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));padding:0;list-style:none}
.catalogue a{display:block;padding:.9rem 1.1rem;border:1px solid #afc1d4;border-radius:.6rem;background:white}
.views section{min-width:0;border:1px solid #afc1d4;border-radius:.75rem;overflow:hidden;background:#fff}
.caption{display:flex;align-items:center;justify-content:space-between;gap:.55rem;flex-wrap:wrap;padding:.65rem .85rem;background:#e4edf7;border-bottom:1px solid #afc1d4}
section+section .caption{background:#ddf0e9}.caption h2{margin:0;font-size:1rem}.caption a{font-size:.9rem}
iframe{display:block;width:100%;height:56rem;border:0;background:#fff}
img{display:block;width:100%;height:auto}
@media(max-width:58rem){.views{grid-template-columns:1fr}}
`;

function page(title, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${css}</style></head><body><main>${body}</main></body></html>\n`;
}

function run(file, args, options) {
  return execFileSync(file, args, {encoding: 'utf8', maxBuffer: 2 * 1024 * 1024, ...options});
}

export function comparison({label, native, bpmn}, selectedTheme, defaultTheme) {
  const original = `foundry/${native}`;
  const diagram = native.endsWith('.svg');
  const view = diagram ? 'tesserae.svg' : dashboardThemes[selectedTheme].file;
  const preview = (file, name) => diagram
    ? `<img src="${file}" alt="${name} ${label}">`
    : `<iframe src="${file}" title="${name} ${label}" sandbox></iframe>`;
  const themeLinks = diagram ? '' : `<nav class="theme-links" aria-label="Tesserae theme">${Object.entries(dashboardThemes)
    .map(([theme, {label}]) => {
      const href = theme === defaultTheme ? 'index.html' : 'alternate-theme.html';
      const current = theme === selectedTheme ? ' aria-current="page"' : '';
      return `<a href="${href}"${current}>${label}</a>`;
    }).join('')}</nav>`;
  return page(label, `<div class="comparison-nav"><nav><a href="../index.html">All comparisons</a></nav>${themeLinks}</div><h1>${label}</h1><p>Both views use the same source model.</p><div class="views">
<section aria-labelledby="native"><div class="caption"><h2 id="native">Foundry</h2><a href="${original}">Open native output</a>${bpmn ? '<a href="foundry/diagram.bpmn">BPMN file</a>' : ''}</div>${preview(original, 'Foundry')}</section>
<section aria-labelledby="presented"><div class="caption"><h2 id="presented">Tesserae</h2><a href="${view}">Open Tesserae ${diagram ? 'SVG' : 'view'}</a>${diagram ? '<a href="tesserae.html">Open Tesserae HTML</a>' : ''}</div>${preview(view, 'Tesserae')}</section></div>`);
}

function build(foundry, destination, theme) {
  if (existsSync(destination)) throw new Error('Choose a fresh output directory.');
  const work = mkdtempSync(join(dirname(destination), '.visual-views-'));
  try {
    const generator = join(work, 'diagramgen');
    const output = join(work, 'bundle');
    mkdirSync(output);
    run('go', ['-C', join(foundry, 'modeling', 'diagram'), 'build', '-o', generator, './cmd/diagramgen']);
    for (const sample of cases) {
      const folder = join(output, sample.id);
      const original = join(folder, 'foundry');
      mkdirSync(folder);
      const source = join(folder, 'source.json');
      copyFileSync(resolve(foundry, sample.source), source);
      run(generator, ['generate', source, original]);
      const json = run(generator, ['tesserae-view', source]);
      writeFileSync(join(folder, 'tesserae-model.json'), json);
      const model = JSON.parse(json);
      if (sample.native.endsWith('.svg')) {
        const {svg} = diagramDrawing(model.components[0]);
        writeFileSync(join(folder, 'tesserae.svg'), svg + '\n');
        writeFileSync(join(folder, 'tesserae.html'), renderPage(model));
      } else {
        for (const [palette, {file, mode}] of Object.entries(dashboardThemes)) {
          writeFileSync(join(folder, file), renderPage({...model, category: '', theme: palette, mode, density: 'compact'}));
        }
        const alternateTheme = theme === 'slate' ? 'foundry' : 'slate';
        writeFileSync(join(folder, 'alternate-theme.html'), comparison(sample, alternateTheme, theme));
      }
      writeFileSync(join(folder, 'index.html'), comparison(sample, theme, theme));
      run(generator, ['check', source, original]);
    }
    const links = cases.map(({id, label}) => `<li><a href="${id}/index.html">${label}</a></li>`).join('');
    writeFileSync(join(output, 'index.html'), page('Foundry and Tesserae comparisons',
      `<h1>Foundry and Tesserae comparisons</h1><p>Open a dashboard or diagram to compare both renderers.</p><ul class="catalogue">${links}</ul>`));
    if (existsSync(destination)) throw new Error('Output directory appeared while building.');
    renameSync(output, destination);
  } finally {
    rmSync(work, {recursive: true, force: true});
  }
}

const usage = 'Usage: node scripts/compare-foundry-views.js [--theme slate|foundry] FOUNDRY_CHECKOUT NEW_OUTPUT_DIRECTORY';
function main() {
  let args;
  try {
    args = parseArgs({
      options: {theme: {type: 'string', default: 'slate'}, help: {type: 'boolean'}},
      allowPositionals: true,
    });
  } catch (error) {
    console.error(error.message);
    console.error(usage);
    process.exitCode = 2;
    return;
  }

  const {positionals: [foundry, out, extra], values: {theme, help}} = args;
  if (help) {
    console.log(usage);
    return;
  }
  if (!foundry || !out || extra !== undefined || !Object.hasOwn(dashboardThemes, theme)) {
    console.error(usage);
    process.exitCode = 2;
    return;
  }

  try {
    const destination = resolve(out);
    build(resolve(foundry), destination, theme);
    console.log(join(destination, 'index.html'));
  } catch (error) {
    console.error(error.stderr?.trim() || error.message);
    process.exitCode = 1;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
