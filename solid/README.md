# Solid adapter

Install Solid in the consuming app and import the dashboard from `tesserae/solid`.
Use the same `tesserae/v1` dashboard model on the server and at hydration. The
adapter renders native elements and plain text in the order supplied by the
model. `Dashboard` supports metric, status, progress and table cards.

```jsx
import { Dashboard } from 'tesserae/solid';
import 'tesserae/framework.css';
import model from './dashboard.json';

export default function App() {
  return <Dashboard model={model} />;
}
```

`Dashboard` renders a `<main>` landmark by default. Inside an existing app
landmark, use `<Dashboard model={model} as="section" />` to give the section the
model title as its accessible name. The app owns the document title and shell.
Language, direction, theme, mode and density apply to the dashboard subtree.

Use `<Report model={model} />` for a model with `kind: 'report'`. `Report`
accepts the same `as` prop and uses the report layout. It supports dashboard
cards as well as prose sections, callouts, metadata, grouped tables and
ordered recommendations.

Set `headingLevel={2}` on an embedded `Dashboard` or `Report` beneath the
host's `h1`. Titles default to rank 1 and accept ranks 1 through 4. Titled
cards sit one rank lower and recommendation items sit two ranks lower.
Tables use their native captions.

The same export provides `Metric`, `Status`, `Progress` and `Table` for use in
custom layouts. Give each a `component` prop containing the corresponding
typed model object. A wrapper with class `ts-scope` applies the shared styles
to standalone cards. Report cards are `Section`, `Callout`, `Metadata`,
`GroupedTable` and `Recommendations`. Each card accepts `lang` to set the
language on its outer element.
By default, supplied text inherits the app language. Built-in states such as
`Unknown` and `No records` get English language and direction attributes
unless the card has an explicit English language.

```jsx
import { Metric } from 'tesserae/solid';
import 'tesserae/framework.css';

export function QueueSummary() {
  return (
    <div class="ts-scope" data-theme="sand" data-mode="auto">
      <Metric component={{type: 'metric', title: 'Open requests', value: 0}} />
    </div>
  );
}
```

Use Solid's normal SSR and hydration setup. If the app owns the shell and
calls `renderToString` directly, add Solid's hydration script to that shell
and call `hydrate` with the same initial model. The package export selects the
client build in bundlers that resolve the `browser` condition and the server
build in Node. After mount, replace model
objects through a signal or store. Validation reports the failing model path
for unsupported shapes. The model contract and text budgets are described in
[the architecture guide](../docs/architecture.md).

TypeScript consumers can import `DashboardModel`, `ReportModel` and individual
card types from `tesserae/solid`. The types accept readonly fixture arrays.
Use `satisfies DashboardModel` or `satisfies ReportModel` to check an inline
model while preserving its component literals. Runtime validation still
checks bounds, language tags and other constraints that types cannot express.

## Verify the adapter

```sh
npm ci --ignore-scripts
node solid/build.mjs --check
node solid/verify-dashboard.mjs
node solid/verify-report.mjs
```

The proofs use Solid's server renderer and browser runtime with JSDOM. They
compare the pinned Foundry dashboard export, the worked dashboard and report,
and the remediation snapshots against the HTML adapter. They check plain-text
escaping, native table, progress, definition-list and recommendation semantics,
validation paths, hydration of existing DOM, and reactive updates. Visual layout,
print and assistive technology need separate checks in the consuming app.

Edit `index.jsx` and regenerate both ESM targets with `node solid/build.mjs`.
Both generated entries expose the same components.

A standalone `Metric` accepts `headingLevel={3}` (integers 1 through 6)
when embedded below a host section heading. The default is `h2`; the option does
not change a dashboard or report model.
