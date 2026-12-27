# Dashboard and diagram views from Foundry

Tesserae's static renderer accepts `tesserae/view/v1` views from
`diagramgen tesserae-view MODEL`. Each view is a standalone HTML page.
The native Foundry bundle gives you a comparison from the same source.

## Recipe gallery

Open the preview files from a Tesserae checkout. The recorded models below
render with Node 22+ and no dependencies.

### Operations dashboard

A headline metric, grouped bars, a daily line chart and a detail table.
Each chart opens an exact-value table under **View values**. Graphs fit the
available width by default. Select **Show actual size (scroll to inspect)** to
read the full-size plot within its own keyboard-scrollable region. Each graph
has its own control, independent of **View values**. Print fits the plots and
hides the size controls. In Chromium 156, the exact-value table printed with
**View values** closed. Other browsers may omit the table. Before printing,
open **View values** for each chart and check that print preview shows the
full labels and exact values.

The legend keeps its color swatches readable when series names wrap. When a
line chart contains multiple series, its legend also shows each line's stroke
pattern so readers can match dashed and solid lines without relying on color
alone.

If shortened category labels would look identical, the plot uses distinct
literal category endings where they fit and identify a unique category.
Otherwise the plot uses one-based row positions and **View values** includes a
matching Position column. The numbers refer to the original data rows, even
when some axis ticks are omitted. The full category names and exact values
remain in the table. Follow the print-preview guidance above to check they
appear in the printed output.

![Weekly operations dashboard with a metric, grouped bars, a line chart and daily detail in Tesserae dark](images/operations-dark.png)

[Dark HTML](../examples/generated/foundry-chart-dark.html) ·
[Foundry palette HTML](../examples/generated/foundry-chart-foundry.html) ·
[View JSON](../test/fixtures/foundry/chart-view.json)

### Access request swimlane

A request moves between the requester, service desk and approver. Branch
labels show what happens when details are missing or access is declined.

![Access request diagram spanning Requester, Service desk and Approver lanes](images/access-request-swimlane.png)

[Tesserae SVG](../examples/generated/foundry-swimlane.svg) ·
[View JSON](../examples/foundry/swimlane-view.json) ·
[Foundry source model](https://github.com/spik3r/clanker-foundry/blob/b870e9f68c55be3f68c0c54546f6e96dd1c0d100/modeling/diagram/examples/flowchart-swimlane.json)

### BPMN order process

Lanes, events, gateways and annotations show how an order moves through
the process. Use the comparison gallery for parallel and rework examples and
their editable BPMN files.

[Tesserae HTML](../examples/generated/foundry-process-view.html) ·
[View JSON](../test/fixtures/foundry/process-view.json)

### Render the examples from source

From the Tesserae root:

```sh
(
  set -eu
  preview=$(mktemp -d)
  node bin/tesserae.js test/fixtures/foundry/chart-view.json > "$preview/operations.html"
  node bin/tesserae.js examples/foundry/swimlane-view.json > "$preview/swimlane.html"
  node bin/tesserae.js test/fixtures/foundry/process-view.json > "$preview/order.html"
  printf 'Open the HTML files in %s\n' "$preview"
)
```

To customize chart data or diagram geometry, edit the corresponding Foundry
source and export it again. Use `npm run build:examples` to rebuild the
committed examples from their recorded view models. `npm run check:examples`
verifies the files against the generator.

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

Open the Tesserae HTML to see the drawing fitted to its available width.
For a wide or detailed diagram, select **Show actual size (scroll to inspect)**
to restore one SVG coordinate unit per CSS pixel. The drawing can be scrolled
within its focused, labelled region with the keyboard; the rest of the page
does not need to scroll sideways. Clear the checkbox to return to the fitted
overview. The control needs no JavaScript and is hidden in print, which always
uses the fitted drawing. Standalone SVGs and the Foundry model remain unchanged.

## Choose a dashboard theme

The gallery opens with **Tesserae dark**. Use **Foundry palette** on any
dashboard comparison to match Foundry's background, cards and series
colours. The Foundry palette follows the browser's light or dark setting.
Use `--theme foundry` when generating the gallery to open comparisons in
that palette by default. `--theme slate` opens Tesserae dark. Both options
are available in either build.

For a standalone HTML view, set these top-level fields in the
`tesserae/view/v1` JSON and run `node bin/tesserae.js model.json > view.html`.

| Look | Theme | Mode |
| --- | --- | --- |
| Tesserae dark | `slate` | `dark` |
| Foundry colours following the browser | `foundry` | `auto` |
| Foundry colours with a fixed mode | `foundry` | `light` or `dark` |

The `sand` theme is also available for standalone renders. The theme affects
dashboard styles and the HTML shell. Diagram drawings use the plain or themed
palette authored in the Foundry model.

## Ownership and limits

- Tesserae owns the web shell, responsive chart rows, legends, data tables
  and rendering. Bars use a zero baseline and both chart types use rounded
  axis ticks. Categories and series retain their source order, with exact
  values in the chart table. The static renderer caps HTML at 1 MiB. A large
  table can exceed that limit after HTML escaping.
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
