# React dashboards and reports

Use `tesserae/react` from a pinned Tesserae checkout in a React 19 app. Both
layouts take `tesserae/v1` JSON and render plain text and native elements in
model order. `Dashboard` accepts metric, status, progress and table cards.
`Report` requires `kind: 'report'` and also accepts section, callout, metadata,
grouped table and recommendations cards. [Foundry dashboard fixtures](../test/fixtures/foundry/README.md)

```jsx
import { Dashboard } from 'tesserae/react';
import 'tesserae/framework.css';

export function App({model}) {
  return <Dashboard model={model} />;
}
```

`Dashboard` and `Report` use a `<main>` by default. Pass `as="section"` to place
either inside an existing main landmark. The section takes its accessible name
from the model title. The host app owns its document title and supplies the same
model for server rendering and the first hydrated render. Pass a new model prop
for updates. Theme, density, colour mode, language and direction apply to the
layout subtree. [Example report model](../examples/report.json)

Set `headingLevel={2}` on an embedded `Dashboard` or `Report` beneath the
host's `h1`. Titles default to rank 1 and accept ranks 1 through 4. Titled
cards sit one rank lower and recommendation items sit two ranks lower.
Tables use their native captions.

For one card, import `Metric`, `Status`, `Progress`, `Table`, `Section`,
`Callout`, `Metadata`, `GroupedTable` or `Recommendations`. Pass an object of
the corresponding `type` from `model.components` as the `component` prop. Use
a `.ts-scope` host to apply the same styles outside a layout. Cards inherit
language from the host unless you pass `lang` to the component. Built-in labels
are marked as English when the supplied language is non-English or the card
inherits its language.

```jsx
import { Metric } from 'tesserae/react';
import 'tesserae/framework.css';

export function QueueCount({measurement}) {
  return (
    <div className="ts-scope" data-theme="slate" data-mode="auto" data-density="compact">
      <Metric component={measurement} />
    </div>
  );
}
```

Shared validation checks model fields, component types and collection limits.
Validation errors expose `ERR_TESSERAE_VALIDATION` and the model path. Use the
static renderer to produce a standalone HTML document.
[Tesserae model contract](../docs/architecture.md)

## Verify rendering

From the Tesserae checkout with the repository test dependencies installed:

```sh
node react/verify-dashboard.mjs
node react/verify-report.mjs
```

The proofs use React and ReactDOM 19.3.1. Server rendering checks the worked
dashboard, pinned Foundry fixtures, and worked, Arabic and remediation reports
against the static renderer. The jsdom checks hydrate existing markup and
replace models, covering native table and list semantics, empty rows, literal
text, direction and theme updates. Report browser appearance, print and
assistive technology still need manual checks.

For an SSR-only replay against a trusted project that provides React and
ReactDOM 19.3.0 or 19.3.1 as a matching pair:

```sh
node react/verify-dashboard.mjs --deps-manifest /absolute/path/to/trusted/package.json
```

TypeScript 5 consumers can import `DashboardModel`, `ReportModel` and the
individual card model types from `tesserae/react`. Install `@types/react` in a
TypeScript React app. Runtime validation still checks input read from JSON.

A standalone `Metric` accepts `headingLevel={3}` (integers 1 through 6)
when embedded below a host section heading. The default is `h2`; the option does
not change a dashboard or report model.
