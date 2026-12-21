# Tesserae

Reusable presentation components and themes for HTML, React and Solid.
Tesserae renders supported dashboards and diagrams from Foundry. The examples
use fictional data.

- [Dashboard and diagram recipes](docs/visual-views.md#recipe-gallery) show bar
  and line charts, swimlanes and BPMN with runnable sources and previews.
- [Examples by output and integration](docs/examples.md) cover reports,
  authored HTML, React, Solid and the comparison gallery.

## Layers

```text
common/    Framework-neutral vocabulary and component contract
themes/   Shared semantic CSS tokens, skins, density and colour modes
html/     Implemented: plain CSS assets and a static Node HTML renderer
react/    React 19 pages and standalone cards
solid/    Solid 1.9 pages and standalone cards
jekyll/   Experimental Liquid proof + tested synthetic fixture (not exported)
```

React, Solid and HTML share model validation and tokens. Each adapter renders native elements in model order. The HTML renderer and CLI run without React, Solid or Ruby.

- **[Shared contract](common/README.md):** metrics, status, progress, narrative sections, callouts, metadata, grouped tables and ordered recommendations.
- **[Themes](themes/README.md):** slate/sand skins; independent light/dark/auto modes and compact/comfortable density.
- **[Framework-less HTML/CSS](html/README.md):** use the built stylesheet directly, or generate inert, self-contained HTML with Node.
- **[Architecture](docs/architecture.md)** and **[roadmap](docs/plan.md):** integration boundaries and incremental delivery.

## Start in a React or Solid app

Import `Dashboard`, `Report` or a standalone card from `tesserae/react` or
`tesserae/solid`, and load `tesserae/framework.css`. The framework guide shows
how to pin Tesserae and render the same fictional Foundry export in both apps.
[Foundry web app guide](docs/framework-consumer.md) · [React API](react/README.md) · [Solid API](solid/README.md)

For app shells, native form controls, dialogs, menus, tabs and interactive
tables, use the React or Solid app entry with the same scoped CSS.
[App components](docs/app-components.md)

## Start without a framework

Copy `html/tesserae.css` beside your HTML and use the documented `ts-*` classes. See [the hand-written example](html/example.html). This route needs **no Node or client JavaScript**.

For authored articles, wrap native content in `class="ts-prose"`. [The prose example](html/prose-example.html) demonstrates headings, nested lists, quotes, links and literal code using shared tokens. See [the content boundary and integration limits](html/README.md#authored-article-typography).

For deterministic generation at build time (Node 22+):

```js
import { renderPage } from './html/index.js';
const html = renderPage({
  version: 'tesserae/v1', title: 'Sample dashboard',
  theme: 'slate', mode: 'auto', density: 'comfortable',
  components: [{ type: 'metric', title: 'Tasks remaining', value: 0 }]
});
```

The root package export points to the HTML renderer.

To render an existing JSON model from a checkout, without installing packages:

```sh
node bin/tesserae.js --help
node bin/tesserae.js examples/report.json > report.html
node bin/tesserae.js - < examples/dashboard.json > dashboard.html
```

The CLI accepts one filepath or `-` for stdin, allows up to 1 MiB of strict UTF-8 JSON, and writes standalone HTML to stdout. Shell redirection creates or truncates the destination; choose a separate path from the input. See [CLI limits and errors](html/README.md#json-command-line-interface).

To render Foundry charts or diagram views from recorded exports, follow the
[dashboard and diagram recipes](docs/visual-views.md#recipe-gallery).
These recipes run with Node 22+ from a source checkout. Use the
[comparison gallery](docs/visual-views.md#run-the-comparison-gallery) to build
the native output alongside the Tesserae view and compare dashboard themes.

For non-English documents, set `lang` (for example, `fr` or `ar`) and independently set `dir: 'rtl'` when needed. Defaults remain English with no explicit direction. [Language and direction](html/README.md#document-language-and-direction) describes validation, built-in English labels and current limits. The [fictional Arabic report](examples/rtl-report.json) works with the same CLI.

## Make a weekly remediation snapshot

Use the [first fictional snapshot](examples/remediation-snapshot-a.json) as
a starting point and compare it with the [next period](examples/remediation-snapshot-b.json).
Keep the headings and columns fixed. Replace the period, scope, decision, counts
and rows with reviewed values for that period. Leave unmeasured metrics as
`"state": "unknown"`; supply `"value": 0` only when zero was established.
Table cells are text, including displayed counts. Use `"Unknown"` when a
queue count was not measured; use `"0"` only for a measured zero. Keep the
status explicit so the distinction survives printing or reading without colour.

For example, replace the Queue summary's `rows` array with these two fictional
rows once the report scope reflects the new queues:

```json
[
  ["Example intake", "Unknown", "Inventory review pending"],
  ["Example operations", "0", "No pending verification"]
]
```

```sh
node bin/tesserae.js examples/remediation-snapshot-b.json > remediation-snapshot.html
```

Scan the rendered page for stale rows and dates before sharing. Use aggregate,
audience-cleared information only. Keep individual findings and evidence in the
approved restricted record. The renderer formats supplied data; it does not
calculate counts, check evidence, or decide what can be shared.

Open the generated HTML and use the browser’s **Print → Save as PDF** to create
an A4 copy. Check the print preview before sharing. Longer tables may span pages;
check that their column headings repeat. Use an editable document when reviewers
need to revise the wording.

## Component gallery

[Open the gallery index](examples/generated/gallery/index.html) for all 12 theme/mode/density combinations using identical fictional data. Every supported component, explicit empty states, metric absence states, long text and escaped markup are included. See [the review checklist](docs/gallery.md) for the manual checks still needed.

## Develop

The static renderer and example checks run without dependency installation.

```sh
npm test                 # verifies committed CSS is current, then tests
npm run build:styles     # themes + HTML styles -> html/tesserae.css
npm run build:examples   # styles + fictional examples, gallery and article matrix
npm run check:examples   # read-only exact output inventory and byte comparison
```

GitHub Actions runs the contract tests and rebuilds examples on Node 22 and 24, then rejects generated-asset drift. The read-only example check runs before tests and again after rebuilding: it rejects missing, stale, unexpected (including ignored) files and symlinks in `examples/generated/`, and checks generated dashboard/report model bytes too. One manifest drives generation and checking; the build does not delete obsolete files. Review and remove obsolete output explicitly when changing the manifest. Git diff remains a separate final guard for other tracked changes. The static CI job uses pinned actions and read-only repository permissions. Automated accessibility contracts check native progress labels, explicit metric absence states, and calculated WCAG contrast (at least 4.5:1) for opaque semantic text tokens against the declared page, card and soft surfaces in both skins, dark/auto-dark and print palettes. The contrast test reads source tokens, not browser-computed styles; it does not verify cascade behavior, forced colours, native progress appearance or decorative borders. These checks do not replace screen/print or assistive-technology QA.

A separate CI job installs pinned development dependencies and checks the
framework adapters and generated scoped stylesheet.

```sh
npm ci --ignore-scripts
npm run test:react
npm run test:solid
npm run test:types
npm run check:framework-styles
```

Generated examples in `examples/generated/` are reproducible local previews. Static structural checks pass; **screen/print visual QA has not been completed**. CSS requests table-header repetition and row break avoidance, but pagination remains browser-dependent. No pixel-exact PDF or page numbering guarantee.

No private reference images, source reports, branding or operational datasets belong in this repository. Do not mistake example content for evidence about a real system.
