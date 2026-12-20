# Scoped delivery plan

## Framework adapters, 2 December 2026

| Step | Acceptance |
| --- | --- |
| Share input validation and scope the styles. | Static examples remain byte-identical. The embedded stylesheet applies to Tesserae content inside an app shell. |
| Build React and Solid dashboards in parallel. | Public package imports render the worked dashboard and pinned Foundry export in source order. Hydration reuses server DOM and handles model replacement. |
| Add report pages and standalone cards. | Worked, RTL and remediation reports match native HTML structure. Report hydration preserves empty states and distinguishes unknown from measured zero. |
| Check package adoption. | The shared model types compile from both public subpaths. Use the same fixture in either host app. [Foundry web app guide](framework-consumer.md) |

For a new Foundry use case, first pin a representative producer export and
verify its output through the intended host. The framework adapters cover
presentation of dashboards and reports. App routing, data loading and actions
belong to the host.

## Framework report printing, 2 December 2026

The A4 check passed for standalone HTML, React and Solid. Each weekly
snapshot fit one page, and the 84-row table kept its headings and row order
across four pages. The check also distinguishes omitted cards from explicit
missing, unknown and measured zero. Replay it when report layout, print CSS
or the intended host's paper settings change. [Check and replay](framework-print.md)

## Embedded heading hierarchy, 2 December 2026

The two framework page components accept an explicit starting heading level.
The title, card titles and recommendation items follow the host's outline,
and tables retain their captions. The default level is 1. Verify native
heading ranks, matching rendered styles and updates after hydration when
changing how report or dashboard titles render. [Host example](framework-consumer.md)

## Choose the presentation path

| If the consumer needs | Use | First acceptance check |
| --- | --- | --- |
| A static Foundry dashboard or report | The [JSON CLI](../html/README.md#json-command-line-interface) renders one self-contained HTML document. Use the [Foundry fixture guide](../test/fixtures/foundry/README.md) for dashboard producer replay or the [weekly snapshot](../examples/remediation-snapshot-b.json) for a standalone report. | Run `npm test` for the static contract and generated examples. Check print layout separately against the [A4 replay](framework-print.md) when changing print inputs or styles. |
| The same model inside a React or Solid page | Use `tesserae/react` or `tesserae/solid` with `tesserae/framework.css`. The host owns the route and model loading; the JSON is still a presentation contract. | Follow the [framework consumer guide](framework-consumer.md#check-repeatability-in-the-host) for the locked framework, type and style checks. |
| A host-owned collection with filters, paging or CSV | Use the separate [React or Solid app entries](app-components.md), not an extension to the JSON renderer. Both expose `AppliedFilters`, `Pagination`, `CollectionToolbar` and `ViewState`. | After installing the locked dev dependencies, run `npm run test:ui` and `npm run test:packed-ui`. The packed [paging replay](framework-consumer.md#replay-a-paged-collection) checks a synchronous mock, not a live endpoint or out-of-order responses. |
| An authored article or blog shell | Use [prose CSS](../html/README.md#authored-article-typography) with trusted HTML. Use the [experimental Jekyll proof](../jekyll/README.md) only when assessing that template stack. | Reuse the relevant local fixture. Verify links and stylesheet ownership before visual review. The Jekyll fixture is not a production adapter or evidence of a hosted blog migration. |

The JSON model and static output do not implement loading state, interactive
filtering, or CSV. In the app entries the host supplies loading/error state,
owns the query and page data, and passes the exact CSV rows to export. Label
whether an export represents the displayed page or all matching records; the
toolbar does not derive that scope from the table. Preserve the shared
model and CSS boundaries rather than adding network state to a renderer.

## Next work, 1 December 2026

Reviewed against main `3818826607295deac6161bfcaeccae710cdf9fc4`.
The [gallery](gallery.md#recorded-keyboard-check) has narrow evidence for
table focus and scrolling in one browser. The [recorded Chromium print
check](https://github.com/spik3r/tesserae/pull/36) produced one A4 page for
each short remediation snapshot and four for the 84-row report. All 84 rows
remained in order and table headings repeated; removing the header failed
that check. The CLI, renderer, stylesheet and both short snapshots are
unchanged from that revision. This covers the tested fixtures and browser
only, not other fixtures, browsers or assistive technology.

| Order | Next task | Acceptance and stop rule |
| --- | --- | --- |
| 1 | Reuse the recorded A4 baseline. Check only missing evidence or a changed input or renderer. In an approved local browser, a new check can use the [weekly snapshot](../examples/remediation-snapshot-b.json) and a synthetic long report. | For any new run, record browser version, font, paper size, page breaks, repeated headings and visible rows. Check that omission, explicit unknown and measured zero are distinguishable in print wherever represented; do not infer that comparison from generated HTML. If there is no approved environment, mark only the new checks not run. Keep existing preview restrictions. |
| 2 | After the print check, test only a presentation defect it exposes, or record that no follow-up is needed. Keep a pinned browser or a short, repeatable local procedure, whichever reproduces the observed behavior with less maintenance. | A targeted check distinguishes the regression from the corrected output and the existing generated assets still match after rebuild. It cannot claim universal pagination or replace a visual/assistive-technology check. No CI browser dependency is implied. |
| Parallel, optional | Review the simplest way to share pinned prose CSS or tokens with Foundry's static documentation export using the fictional Field Notes pages. | In scratch output compare headings, focus, images/captions, narrow code and tables, print and offline links. Do not apply global dashboard CSS to prose by default. Tesserae owns reusable styles; Foundry owns structure, conversion and evidence. No version, package export or default-renderer change is part of this comparison. |
| Later, conditional | Exercise custom post routes in the existing [anonymous Jekyll shell](jekyll-article-proof.md) after the presentation work. Reuse the existing frozen profiles rather than adding another shell. | Verify previous/next links, canonical URLs and feed entry IDs separately at root and `/blog`; a bad prefix or broken neighbour must fail. Record which profiles actually ran. Without a compatible pinned environment, stop at the existing recorded checks. This cannot approve a real blog move, redirects, hosted Pages or a framework port. |

Keep HTML/CSS offline and preserve the existing JSON and CSS entry points.
Pin a consumer fixture before expanding the adapter or model contract.
No real site, operational data or external assets are needed for these tasks.

## Delivered slices and open limits

1. **Foundation (this slice):** original semantic tokens, eight inert components, two synthetic layouts, deterministic renderer and injection/bounds tests. Independent review required; visual QA remains unverified.
2. **Integration proof:** map a small supported Foundry model subset with explicit errors for unsupported charts/diagrams. Pin the dependency/artifact version, preserve Foundry hashes and drift checks, add roundtrip fixtures. Do not fork two independently evolving component catalogues. Status: [consumer fixtures](../test/fixtures/foundry/README.md) retain two hand-authored boundary cases and one byte-exact export produced by pinned Foundry. Local replay checks drift; the Node-only suite exercises the actual Tesserae CLI and fixed expectations. The adapter lives in Foundry.
3. **Component gallery and QA:** deterministic fixtures now cover every component, empty states, long text and all 12 theme/mode/density combinations. The recorded keyboard check is bounded; broader light/dark, print, contrast and assistive-technology review remains pending. Honour any existing preview restrictions; never claim visual coverage from structural tests.
4. **Higher-level components:** grouped evidence tables and metadata are now available as bounded plain-text HTML primitives. Any future chart or diagram in the static JSON contract needs an accessible text/data alternative and contract review.

## Progressive framework adoption

- **Now:** shared vocabulary/themes, HTML/CSS renderer and hand-written no-JavaScript example, adapter boundaries documented.
- **Next larger pilot:** the experimental Jekyll header/post-summary proof uses built CSS and Liquid includes with synthetic fixtures. Nine builds now pass with the blog-pinned rendering subset at root, `/synthetic-preview` and `/blog`. The [compatibility gap map](blog-compatibility.md) records exact source revisions, local layout ownership and remaining Pages/plugin/route/style gates. Full Pages/blog compatibility and manual QA remain unverified; leave existing blog content and URLs untouched until explicitly migrated and verified.
- **Article styling:** scoped `.ts-prose` rules cover trusted authored HTML using the same tokens. A synthetic Jekyll post layout and expanded Markdown fixture pass the nine root/subpath builds and output contracts. This does not add rich HTML to the JSON model or replace a real blog's content, SEO/feed handling or theme integration review.
- **Head/post metadata:** a separate [anonymous SEO/feed fixture](jekyll-metadata-proof.md) passes sixteen root/subpath and development/production builds with pinned plugins, default and custom synthetic routes, page/site author precedence and one stylesheet owner. Route URLs and Atom entry IDs have separate checks; real redirects/subscription continuity remain unverified alongside attribution/layouts and presentation.
- **Pages activation:** the opt-in [Pages 232 profile](jekyll-pages-proof.md) passes the same sixteen cases on Ruby 3.3.11 with the default plugins plus SEO/feed, safe mode and no theme. Ruby 4 resolution fails on CommonMarker. Hosted/runtime parity, remaining plugin features and real blog ownership remain unverified.
- **Composed article shell:** the [anonymous article proof](jekyll-article-proof.md) now combines ordered native navigation, skip/main, article/site footers and prose with the metadata foundation. Sequence, single and empty cases cover default dated routes at root and `/blog`; the proof distinguishes real builds/activation from Node contracts. Use this existing composition for the next permitted presentation review instead of adding duplicate shell fixtures. Custom-route neighbours, real navigation/excerpts, redirects/subscriptions and browser/keyboard/print acceptance remain separate gates.
- **Article archive:** the [anonymous archive proof](jekyll-archive-proof.md) adds native article cards and descriptive read links with escaped plain-text descriptions by default. Rendered Jekyll excerpts require explicit boolean opt-in for trusted site-author content; arbitrary HTML is not sanitized. Populated/empty and opt-in boundary examples reuse the existing shell and frozen profiles. Real excerpt policy and presentation acceptance remain separate.
- **React and Solid:** both adapters expose dashboard and report pages, nine standalone cards and the shared model types. The Foundry dashboard export is a fixture for both adapter paths.
