# React dashboard pilot (experimental)

This is a source-only server-rendering proof. A supported React integration is
**not implemented, exported or installable**. No React dependency is required for
the current HTML/CSS version. Live site, hydration, browser and print behavior
have not been qualified. There is no named production React consumer yet.

`createDashboard(React.createElement)` creates a React component for trusted
`tesserae/v1` dashboard models. It consumes the same model as the static HTML
example, uses native elements and ordinary React text children, and supports
metric, status, progress and table cards. Unsupported versions, kinds, component
types and core shapes fail explicitly. This is not the HTML renderer's complete
validator or diagnostic contract; do not use the pilot as an untrusted-input
boundary. Report components, SSR streaming and hydration are outside scope.

For a standalone experimental preview use the existing
[`html/tesserae.css`](../html/tesserae.css) bundle; the pilot emits the same
semantic classes and theme attributes with local language/direction on its main
landmark. The bundle has document-global styles, so do not import it globally
into a shared application shell. The host owns its document title, body theme
and landmark placement. Use an isolated document, not another nested main.

## Replay the SSR proof

Using Node 22 or later and an already-provisioned, trusted project with matching
`react@19.3.0` and `react-dom@19.3.0`, run from this repository:

```sh
node react/verify-dashboard.mjs --deps-manifest /absolute/path/to/trusted/package.json
```

The script resolves only the named React dependencies relative to the supplied
manifest. It does not execute the host project, install anything or run as part
of default CI. The worked dashboard is rendered by the real ReactDOM server and
the static HTML renderer; HTML wrappers and React text-boundary comments are
excluded from comparison. The proof separately checks measured zero versus
unknown, native progress label, named table region, table headers, row order,
empty-table and RTL states, plain-text escaping, and unsupported input.

Before export, name a consumer, share framework-neutral validation with the
HTML adapter without changing its diagnostics or output, and verify hydration
and accessibility in that consumer. The pilot does not qualify Solid or Jekyll.
