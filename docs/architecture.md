# Contract and ownership

A caller supplies `version: tesserae/v1`, title, components and optional subtitle/footer. Theme (`slate`/`sand`), mode (`auto`/`light`/`dark`), density (`comfortable`/`compact`) and kind (`dashboard`/`report`) are independent options.

Optional `lang` defaults to `en` when omitted/undefined. It must be a primitive string of at most 128 UTF-16 code units accepted by `Intl.getCanonicalLocales`; supplied spelling is retained. This Unicode language-tag syntax is a subset of BCP 47: private-use-only and grandfathered tags such as `x-private` and `i-klingon` are rejected. Validation checks syntax, not translation availability or that the supplied text matches the language. Optional `dir` accepts only `ltr` or `rtl`; omitted/undefined emits no `dir` attribute, keeping the existing browser default. Explicit null, empty strings and other types are rejected for both fields. Language does not infer direction. Both are emitted on the native `<html>` element and apply through normal inheritance.

Built-in English absence/empty-state labels, recommendation field labels and default header/footer text receive `lang="en" dir="ltr"` on non-English documents. Supplied text retains the document language. Existing English output markup is unchanged apart from the rebuilt shared stylesheet. There is no translation dictionary, locale-specific number/date formatting, per-field language model, automatic direction detection or array reversal. Logical inline CSS sides support explicit RTL documents, but browser/print/bidirectional-text and assistive-technology QA remain unverified.

Components:
- metric: title, finite numeric value, optional unit/description; or state missing/unknown/not-applicable with no value.
- status: title, label, tone neutral/positive/warning/negative. Label carries meaning independently of colour.
- progress: title, label, finite value and positive max; value must lie in [0,max].
- table: title, 1–8 column labels, 0–200 rows with exactly matching plain-text cells. Optional `rowHeaders: true` makes the first cell of each data row a non-empty row header; omitted/undefined or false keeps ordinary data cells. Other rowHeaders values are rejected. Optional plain-text `description` adds explanatory context inside the native caption; omitted/undefined or empty means no description. Other non-string values are rejected. A focusable scroll region provides access on narrow screens.
- metadata: title and 0–32 ordered `{label, value}` entries, each non-empty plain text, rendered as native definition-list pairs. Caller supplies explicit absence labels; no facts are inferred. Empty entries render “No metadata”.
- grouped-table: title, shared 1–8 columns, optional description/rowHeaders, and 0–16 ordered groups. Each group has title, optional description and rows following the ordinary table contract. Each group gets its own native caption/column headers and scroll region. Across all groups, at most 200 rows and 200,000 cell text code units, not those limits per group. Empty groups render “No groups”; an empty group table renders “No records”.
- section: title and up to 16 plain-text paragraphs.
- callout: title and text.
- recommendations: title and 0–32 ordered items with non-empty title/action, optional non-empty rationale/owner/status. Native ordered list with item headings and optional definition pairs. All fields share a 100,000-code-unit budget, including the component title. No priority, approval or completion inferred. Empty lists say “No recommendations supplied”.

A model allows up to 64 components, 8,000 UTF-16 code units per text value and 200,000 UTF-16 row-cell code units per ordinary table. The standalone HTML renderer limits the final UTF-8 document to 1 MiB. Component `type` must be a primitive string naming a supported component; arrays and objects are rejected without property-key coercion. Unsupported components/options are refused. Lists must be dense arrays with an own element at every index; sparse arrays are rejected rather than silently losing content. Optional unit, description and subtitle fields may be omitted, undefined or empty strings, but other non-string values are rejected (including null, false and zero). This JS API is not a strict JSON parser: callers must handle duplicate keys and enforce upstream schemas. Additional object properties are ignored, never interpolated. The renderer performs no aggregate computations, inference, network access or arbitrary HTML insertion. It reads its bundled CSS once. Caller input is HTML-escaped; links, executable markup, images and expression evaluation are deliberately absent.

The table cell budget sums the supplied row-cell strings before HTML escaping, including cells rendered as row headers. The title, description and column labels do not count toward that sum; each keeps its own 8,000-unit text limit. Each ordinary table has its own cell budget. A grouped table shares its cell budget across all groups. The complete UTF-8 HTML document still has its separate 1 MiB limit.

## Validation diagnostics

Validation failures in the HTML renderer preserve `TypeError`/`RangeError` and
expose the stable code `ERR_TESSERAE_VALIDATION` plus a read-only, zero-based
model `path`. Nested cell/entry/item errors identify the field; aggregate limits
identify their owning collection or `$` for the complete document. Paths use
contract keys only, and diagnostic messages never interpolate submitted values.
The CLI adds these internally recorded locations to its existing render-failure
prefix while retaining generic errors for parser, asset and unexpected failures.
See [validation locations](../html/README.md#validation-locations) for examples
and the first-failure/JavaScript-object limitations. The HTML, React and Solid
adapters share validation for page options and all nine component types.

## Foundry boundary

Foundry's Go `dashboard/v1` and local `report/v1` schemas are domain and
generation contracts. Foundry owns source validation, canonical model hashes,
manifests, ownership guards, and producer output limits.

`diagramgen tesserae MODEL` maps supported `dashboard/v1` numeric stats and
tables into `tesserae/v1`. This compatibility export refuses charts and other
unsupported widgets. Its source contract accepts dashboard models only.
[Foundry producer contract](https://github.com/spik3r/clanker-foundry/blob/main/modeling/diagram/TESSERAE.md#metrics-and-tables-compatibility-export)

The [fixture guide](../test/fixtures/foundry/README.md) distinguishes two hand-authored boundary fixtures from a fictional dashboard generated by a pinned Foundry `diagramgen tesserae` and recorded as unedited stdout. The Node-only consumer test feeds those exact bytes to Tesserae's public CLI and independently checks component and column order, decimal and zero values, and literal-text escaping. The guide documents how to replay the producer and compare its bytes.

React and Solid dashboard and report adapters consume `tesserae/v1`. Both
frameworks exercise the same pinned Foundry dashboard export. Their report
fixtures are authored directly for Tesserae. The host app supplies the model
and the framework lifecycle. [Foundry web app guide](framework-consumer.md)

For static browser delivery, `diagramgen tesserae-view MODEL` exports
`tesserae/view/v1` for supported dashboards with charts and supported
diagrams. Foundry computes diagram geometry and exports drawing data.
Tesserae's static HTML renderer validates the view and presents it as an
inert standalone page. Run `node bin/tesserae.js view.json > view.html` from
the Tesserae root after saving the export as `view.json`.
[Dashboard and diagram recipes](visual-views.md#recipe-gallery)

## Layered repository

```text
common/ + themes/
       ├── html/     (implemented: CSS + build-time Node renderer)
       ├── react/    (dashboard, report and cards for React 19)
       ├── solid/    (dashboard, report and cards for Solid 1.9)
       └── jekyll/   (experimental proof; synthetic builds verified)
```

Dependencies point from adapters to shared layers, never the reverse or sideways to another adapter. Each adapter owns its layout and rendering while consuming the same checked model data.

The checked-in HTML stylesheet is a deterministic build of theme tokens and HTML styles. The renderer and CSS-only example use the same artifact. Existing package-root and `theme.css` exports remain aliases for HTML consumers; source imports should now use `html/index.js` rather than the former `src/index.js`. Framework pages and cards use `tesserae/react` or `tesserae/solid` with the scoped `tesserae/framework.css` stylesheet.
