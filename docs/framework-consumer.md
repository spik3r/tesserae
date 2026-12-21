# Use Tesserae in a Foundry web app

Foundry produces `tesserae/v1` JSON. Tesserae presents that JSON with native
elements, shared styles and explicit validation. The host app owns navigation,
data loading, and when to show a newer model. For the fictional dashboard used
in both adapter checks, start with the [recorded Foundry export](../test/fixtures/foundry/dashboard-producer-export.json).
The [fixture guide](../test/fixtures/foundry/README.md) pins the producer and
shows how to recreate the exact JSON.

## Pin the package and framework

Use an app with React 19 and ReactDOM 19, or Solid 1.9. Install Tesserae
from a reviewed Git revision and commit the app lockfile. This revision includes
both adapters, the interactive `/ui` entries and their TypeScript declarations.

```sh
TESSERAE_REF=a9fd5e33ff28921346aed1d1aa3daea2d623c643
npm install "git+https://github.com/spik3r/tesserae.git#${TESSERAE_REF}"
```

npm can resolve a GitHub dependency over SSH. For a build runner that installs
local archives, run `npm pack` from the pinned Tesserae checkout and install the
resulting `.tgz` in the app. The app supplies its own framework peer.

## Render the same model in either app

Copy the fictional export to `dashboard.json` in your example source directory.
In React, use this component inside your app's main landmark.

```jsx
import { Dashboard } from 'tesserae/react';
import 'tesserae/framework.css';
import model from './dashboard.json';

export function Handoff() {
  return <Dashboard as="section" headingLevel={2} model={model} />;
}
```

In Solid, use the Solid export with the same fixture and stylesheet.

```jsx
import { Dashboard } from 'tesserae/solid';
import 'tesserae/framework.css';
import model from './dashboard.json';

export function Handoff() {
  return <Dashboard as="section" headingLevel={2} model={model} />;
}
```

Omit `as` if the adapter should supply the document's main landmark.
`Dashboard` and `Report` default to a level-one title. In an app with its
own `h1`, pass `headingLevel={2}` for the embedded title. The component
sets titled cards one rank below it and recommendation items two ranks
below it. The option supports levels 1 through 4. Tables keep their native
captions. [W3C heading guidance](https://www.w3.org/WAI/tutorials/page-structure/headings/)

Load the scoped stylesheet through the host's CSS pipeline. When rendering
a single card, place it inside a `.ts-scope` wrapper and apply the theme
there. A standalone `Metric` defaults to `h2` and accepts explicit heading
levels 1 through 6.

Make the exact model used for server rendering available to the host's first
client render. For later data, pass a replacement model prop in React or
replace the value in a Solid signal or store. The server and browser render
the supplied model order and values. Measured `0` and an explicit
`"state": "unknown"` stay distinct.

Both adapters render `Report` with an explicit `kind: "report"`. Use the
fictional report to exercise the report-only cards. The pinned Foundry fixture
covers the dashboard export. [Fictional report](../examples/report.json)

For TypeScript, import `DashboardModel`, `ReportModel` or a card model type from
your framework's subpath. Use `satisfies DashboardModel` for a model written in
TypeScript. Inputs read from a JSON file still use runtime validation.
[React usage](../react/README.md) · [Solid usage](../solid/README.md)

## Check repeatability in the host

Use the same producer revision, Tesserae revision, host lockfile and input
when comparing builds. Check component order, table column and row order, and
literal text. Server output repeats byte for byte within one pinned renderer.
Compare native structure and visible text across frameworks because their
hydration markers can differ.

From a Tesserae checkout at `TESSERAE_REF`, run the framework checks for SSR
parity, hydration, generated styles and TypeScript:

```sh
npm ci --ignore-scripts
npm run test:react
npm run test:solid
npm run test:types
npm run test:packed-ui
npm run check:framework-styles
```

The packed UI check extracts the package into a temporary consumer, reuses
the installed test dependencies and runs offline. It verifies the public
React and Solid app entries, the archived stylesheet and the public type
declarations. It mounts both adapters in jsdom and resolves Solid's client
entry using the browser condition.

### Replay a paged collection

Run `npm run test:packed-ui` to replay the fictional workshop supplies
collection through both adapters. The [shared fixture](../scripts/fixtures/packed-ui-consumer.mts)
uses a local mock in place of a Foundry page endpoint. The mock supplies
one page of results for the host's query and sort. For example, the hidden
keyword `floor protection` can return Cutting mats although the keyword
doesn't appear in the table. Changing the query or sort returns to page one.

The synchronous mock does not test out-of-order responses. A separate packed
replay mounts React and Solid in a simulated DOM. It delays page requests
2 → 3 → 2. It resolves the newest response first in one run and resolves
an older response while the newest request is pending in another. The displayed
rows, current page, page count and downloaded CSV all keep the same committed
result. With an asynchronous host, use a request ID
rather than matching page numbers. This replay uses the Solid browser export
but does not run a real browser or a network endpoint.

The replay checks that a selected ID survives a page change and that an
ineligible record keeps its disabled checkbox. **Download selected eligible
rows on this page** exports only the rows that meet all three conditions,
in displayed order. The test checks the resulting CSV bytes, including the
header by itself when the export has no rows.

For a self-contained HTML file, use the [Node CLI](../html/README.md#json-command-line-interface)
with the same JSON fixture.

## Recorded consumer checks

On 2 December 2026, separate Vite apps installed a packed Tesserae revision
[`9ab922b`](https://github.com/spik3r/tesserae/commit/9ab922b4c762d7ef2e9a5cee1f5fa328083d7aea).
Two production builds per app produced byte-identical assets. Both browser
checks rendered the pinned Foundry model and updated it through host state.

| Host | Runtime and build | Browser observations |
| --- | --- | --- |
| React | Node 22.22.1, React and ReactDOM 19.3.1, Vite 7.3.8, React plugin 5.2.0 | Chromium 141.0.7390.37 preserved source order, escaped literal text and keyboard table scrolling at 360 px. Host heading and footer styles were unchanged. |
| Solid | Node 24.22.2, Solid 1.9.20, Vite 8.4.0, Solid plugin 2.11.17 | Chrome 158.0.8127.91 rendered the dashboard and worked report. Host updates kept their section nodes while replacing table and metric data. The build source map records the Solid browser export. |

The browser checks cover those client builds. Separately, a packed install of
[`acc7d84`](https://github.com/spik3r/tesserae/commit/acc7d845d26c5abe1c616fd933f318f33a63ac33) passed strict TypeScript checks in NodeNext and Bundler
resolution and rendered a standalone `Metric` as `h3` on the server in both
frameworks. The server and hydration proofs run in CI with React 19.3.1 and
Solid 1.9.14.

For A4 output, set paper and margins in the host's print stylesheet. A
Chromium replay checks page breaks, repeated table headings and metric
states in both framework reports. [A4 report print check](framework-print.md)
