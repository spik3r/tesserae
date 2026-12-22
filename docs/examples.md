# Tesserae examples

Choose the output or integration that fits the reader. The examples use
fictional data. For model fields, see the [shared contract](../common/README.md).

## Dashboards and diagrams from Foundry

The [recipe gallery](visual-views.md#recipe-gallery) includes an operations
dashboard with bar and line charts, an access request swimlane and an order
process. Open the previews, run the recorded models with Node, or use the
[comparison gallery](visual-views.md#run-the-comparison-gallery) to build
the Tesserae and Foundry versions together.

## Standalone dashboards and reports

From a Tesserae checkout with Node 22+, render the supplied models and open
the resulting files in a browser:

```sh
(
  set -eu
  preview=$(mktemp -d)
  for example in dashboard report rtl-report remediation-snapshot-b; do
    node bin/tesserae.js "examples/$example.json" > "$preview/$example.html"
  done
  printf 'Open the HTML files in %s\n' "$preview"
)
```

| Try this | Source and preview |
| --- | --- |
| Metrics, status, progress and a table | [Dashboard JSON](../examples/dashboard.json) · [HTML](../examples/generated/dashboard-slate.html) |
| Narrative sections, metadata, grouped tables and recommendations | [Report JSON](../examples/report.json) · [HTML](../examples/generated/report-slate.html) |
| Explicit right-to-left layout | [Arabic report JSON](../examples/rtl-report.json) · [HTML](../examples/generated/rtl-report-slate.html) |
| A recurring status snapshot | [Period A](../examples/remediation-snapshot-a.json) · [Period B](../examples/remediation-snapshot-b.json) |

The HTML is self-contained. Browser print can produce a PDF preview; review
pagination for the page size and browser your readers use. Pick a skin,
colour mode and density from the [gallery](../examples/generated/gallery/index.html).

## HTML and article typography

Open the [plain HTML example](../html/example.html) or the [authored prose
example](../html/prose-example.html) directly. For your own page, load the
[stylesheet](../html/tesserae.css) and use the documented classes.

```html
<link rel="stylesheet" href="./tesserae.css">
<article class="ts-prose">
  <h1>Trail status</h1>
  <p>The northern trail is open this weekend.</p>
</article>
```

For Jekyll, use the [article shell and archive proofs](../jekyll/README.md)
to try the experimental Liquid integration with synthetic content.

### Publish a diagram in an article

Use the [diagram figure in the authored prose example](../html/prose-example.html#local-images)
as a starting point. Give the image alternative text that summarizes the flow.
Place a link to the full-size diagram in its caption and put links to guides or
other resources beside the figure as ordinary page links. This keeps resources
reachable when the diagram is an SVG or PNG image or a Foundry view rendered by
Tesserae. When moving or renaming cards, carry over the relevant destinations
and update the visible link text to match.

For a generated view, edit the Foundry source model and export the view again.
Open the rendered article at the expected page width. Follow each route through
its endpoints, check that connectors clear labels and headings, and verify the
nearby links in the final page.

## React and Solid

In a host app, load the shared CSS and pass the model through the public
component. This example uses the [dashboard fixture](../examples/dashboard.json).

```jsx
import { Dashboard } from 'tesserae/react';
import 'tesserae/framework.css';
import model from './dashboard.json';

export function QueueDashboard() {
  return <Dashboard as="section" headingLevel={2} model={model} />;
}
```

For Solid, import `Dashboard` from `tesserae/solid`. For a report, use
`Report` and a model with `kind: "report"`. Both adapters provide standalone
cards. See the [React examples](../react/README.md), [Solid
examples](../solid/README.md) and [pinned host setup](framework-consumer.md).

For app interfaces, use the interactive entry for your framework:

| Interface | Example |
| --- | --- |
| Page shell, navigation, form controls and dialogs | [Compose an app page](app-components.md#compose-an-app-page) |
| Collection views, actions and selection | [Design a collection](app-components.md#design-a-collection-view) and [add actions](app-components.md#add-collection-actions) |
| Charts and period comparisons | [Chart examples](app-components.md#charts-and-period-comparisons) |
| Filtered and paged data | [Browse a collection](app-components.md#browse-a-filtered-collection) |

The host app owns routes, loading and state. Tesserae supplies components,
themes and rendering.

## Foundry input

For bar and line charts or generated diagrams, see the [visual views and
comparison gallery](visual-views.md). The replay keeps a separate native
Foundry bundle for each example, including the source BPMN file where produced.

Open the [metrics and tables dashboard](../examples/generated/foundry-metrics-tables.html)
from your checkout to see the first Tesserae-rendered Foundry example. It uses
the [recorded export](../test/fixtures/foundry/dashboard-producer-export.json)
and rebuilds with the other Tesserae examples. To generate both views from
one source, use the [side-by-side replay](../test/fixtures/foundry/README.md#compare-the-foundry-and-tesserae-views).

Run the public CLI against the checked-in fictional export:

```sh
(
  set -eu
  preview=$(mktemp -d)
  node bin/tesserae.js test/fixtures/foundry/dashboard-producer-export.json \
    > "$preview/foundry-dashboard.html"
  printf 'Open %s\n' "$preview/foundry-dashboard.html"
)
```

Foundry validates the domain model and exports a supported metric and table
view as `tesserae/v1` JSON. Tesserae validates and renders that view. To
regenerate the fixture and compare its exact bytes, use the [pinned producer
replay](../test/fixtures/foundry/README.md#replay-the-pinned-producer). For
diagram, BPMN and document generation, see [Foundry's generator
guide](https://github.com/spik3r/clanker-foundry/tree/main/modeling).
