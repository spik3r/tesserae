# Dashboard and diagram views from Foundry

Tesserae's static renderer accepts `tesserae/view/v1` views from
`diagramgen tesserae-view MODEL`. Each view is a standalone HTML page.
The native Foundry bundle gives you a comparison from the same source.

| Surface | Example | What Tesserae presents |
| --- | --- | --- |
| Dashboard | [Bar and line charts](../examples/generated/foundry-chart-view.html) | Numeric and formatted stats, grouped bar and line charts, tables, and the declared row order. Each chart has a table of its exact values. |
| Flowchart | Basic, swimlane, workflow and code flowchart in the gallery | Flow, labels, lanes and node geometry supplied by Foundry |
| Process | [Order process](../examples/generated/foundry-process-view.html), parallel branches and a rework loop | BPMN diagram geometry and labels. The gallery includes the native BPMN download. |
| System structure | Architecture, UML class and UML sequence in the gallery | Nodes, routes, annotations, labels and styles supplied by the native layout |

## Run the comparison gallery

From a Tesserae checkout with Node 22+ and the Go version used by your
Foundry checkout:

```sh
FOUNDRY=/absolute/path/to/clanker-foundry
preview=$(mktemp -d)
node scripts/compare-foundry-views.js "$FOUNDRY" "$preview/comparisons"
```

Open the printed index. The left pane uses the native Foundry output and
the right pane uses Tesserae. Each example folder contains the source JSON,
the checked Foundry bundle, the view JSON and the Tesserae HTML. Diagram
comparisons show both full SVGs at the same width. Their folders also
include the standalone Tesserae SVG.

## Choose a dashboard theme

The gallery opens with **Tesserae dark**. Use **Foundry palette** on any
dashboard comparison to match Foundry's background, cards and series
colours. The Foundry palette follows the browser's light or dark setting.
Use `--theme foundry` when generating the gallery to open comparisons in
that palette by default. Both options are available in either build.

For a standalone HTML view, set `"theme": "foundry"` in the
`tesserae/view/v1` JSON and run `node bin/tesserae.js model.json`.
The existing `slate` and `sand` themes are also available. Set
`"mode": "light"` or `"mode": "dark"` to choose a fixed colour mode
instead of the default `auto`. Diagram drawings retain their authored colours.

## Ownership and limits

- Tesserae owns the web shell, responsive chart rows, legends, data tables
  and rendering. Bars use a zero baseline and both chart types use rounded
  axis ticks. Categories and series retain their source order, with exact
  values in the chart table.
- Foundry validates the source, computes diagram geometry and exports the
  reviewed shapes, labels and presentation hints as data. The Tesserae
  diagram renderer validates its drawing primitives and local references.
  Diagram colours follow the authored palette.
- The browser views are inert HTML. Framework dashboard components use the
  existing `tesserae/v1` contract. The host app owns interactive state and
  research-page slots. Portable BPMN, SVG, Word and PDF use their native
  generators. Terminal presentation uses Flexgo.
- The older `diagramgen tesserae` metrics-and-tables route still uses
  `tesserae/v1`. It is checked separately against its earlier pinned fixture.

The chart fixture comes from Foundry's fictional operations model and the
process fixture from its fictional order model. A gallery replay checks
the native bundles with Foundry and renders the view JSON with Tesserae.
Use actual browser or print review for the consuming viewport.
