# Common contracts

Framework-neutral semantic vocabulary lives here. `options.js` exports frozen lists of supported themes, modes, densities, layouts and directions (`ltr`/`rtl`) without Node, browser or framework dependencies. The current component data contract is documented in [architecture](../docs/architecture.md); `dashboard.js` checks dashboard models and returns checked text and values for metric, status, progress and table cards. The HTML renderer uses the same checks for those cards. Each renderer escapes its own output and owns any output-size limit.

Adapters should agree on meaning: zero differs from missing/unknown/not-applicable; status has a visible label; progress has a bounded value and maximum; tables have column headers and text cells, with optional first-column row headers to identify each row. They may expose idiomatic APIs, but cannot silently change those semantics. No DOM nodes, JSX, Liquid, CSS class rendering or application-specific models belong in this layer.

Before adding an adapter, introduce shared fixtures to prove equivalent content, labels and invalid-data handling. Keep escaping at each renderer's output boundary, not in shared input data. Do not pass raw HTML between adapters.

Report adapters can represent metadata as ordered label/value pairs and grouped tables as ordered tables sharing column meanings. Preserve group captions and row/column header relationships; grouping does not infer categories, counts, severity or conclusions. `report.js` checks these shapes and shares the table budget across groups. It returns the nested groups as ordinary checked tables.

Recommendations preserve supplied item order and explicit action, rationale, owner and status text. Order is not inferred priority; missing context does not imply approval or completion. Native semantics and safe escaping remain adapter responsibilities.

Document `lang` describes the caller's text language; optional `dir` sets its base writing direction independently. Neither translates content, reformats numbers nor reverses arrays. Adapters should preserve these semantics and distinguish any built-in labels' language from supplied text. The HTML renderer currently accepts bounded Unicode language tags and retains English built-in labels with explicit English metadata on non-English pages. The shared dashboard helper supplies the language attributes for built-in English labels.

For embedded dashboards, import `tesserae/framework.css`. Styles apply within
`.ts-page` or `.ts-scope`. To use individual cards, wrap them in an element
with `class="ts-scope"` and set its `data-theme`, `data-mode` and
`data-density` as needed. The host controls page margins and paper size.
Regenerate the stylesheet with `npm run build:framework-styles` after changing
the shared tokens or HTML component CSS.
