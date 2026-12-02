# React dashboard components

Use `tesserae/react` from a pinned Tesserae checkout in a React 19 app. The
adapter exposes `Dashboard`, `Metric`, `Status`, `Progress` and `Table`. It
takes the same `tesserae/v1` dashboard JSON as the static renderer and renders
plain text and native elements in model order. [Foundry dashboard fixtures](../test/fixtures/foundry/README.md)

```jsx
import { Dashboard } from 'tesserae/react';
import 'tesserae/framework.css';

export function App({model}) {
  return <Dashboard model={model} />;
}
```

`Dashboard` uses a `<main>` by default. Pass `as="section"` to place it inside
an existing main landmark. The section takes its accessible name from the
model title. The host app owns its document title and supplies the same model
for server rendering and the first hydrated render. Pass a new model prop for
updates. Theme, density, colour mode, language and direction apply to the
dashboard subtree.

For one card, pass an object of the corresponding `type` from `model.components`
as the `component` prop. Use a `.ts-scope` host to apply the same styles outside
a dashboard. Cards inherit language from the host unless you pass `lang` to
the component. Built-in absence and empty-state labels are marked as English
when the supplied language is non-English or the card inherits its language.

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

Shared validation checks dashboard fields, component types and table limits.
Validation errors expose `ERR_TESSERAE_VALIDATION` and the model path. Use the
static renderer for `kind: 'report'` or to produce a standalone HTML document.
[Tesserae model contract](../docs/architecture.md)

## Verify rendering

From the Tesserae checkout with the repository test dependencies installed:

```sh
node react/verify-dashboard.mjs
```

The proof uses React and ReactDOM 19.3.1. Server rendering checks the worked
dashboard and pinned Foundry fixtures against the static renderer. The jsdom
check hydrates existing markup and replaces the model twice, covering native
table semantics, empty rows, literal text, direction and theme updates. Browser
appearance, print and assistive technology still need manual checks.

For an SSR-only replay against a trusted project that provides React and
ReactDOM 19.3.0 or 19.3.1 as a matching pair:

```sh
node react/verify-dashboard.mjs --deps-manifest /absolute/path/to/trusted/package.json
```
