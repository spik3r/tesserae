# Scoped delivery plan

## Next work, 1 December 2026

Reviewed against main `3818826607295deac6161bfcaeccae710cdf9fc4`.
The [gallery](gallery.md#recorded-keyboard-check) has narrow evidence for
table focus and scrolling in one browser. The recent print rules and weekly
remediation guide add useful fixtures, not browser pagination evidence.
Start with the existing examples rather than more components.

| Order | Next task | Acceptance and stop rule |
| --- | --- | --- |
| 1 | Verify the fictional report's A4 print output in an approved local browser, without publishing a preview. Use the existing [weekly snapshot](../examples/remediation-snapshot-b.json) and a scratch copy with enough rows to cross a page. | Record browser version, font, paper size and observed page breaks, header repetition, text visibility and grouping. Check that omission, explicit unknown and measured zero stay distinct wherever represented. Include screen and print observations separately. If the environment is not approved or lacks a browser, mark print untested and leave existing restrictions in place. |
| 2 | After the print check, test only a presentation defect it exposes, or record that no follow-up is needed. Keep a pinned browser or a short, repeatable local procedure, whichever reproduces the observed behavior with less maintenance. | A targeted check distinguishes the regression from the corrected output and the existing generated assets still match after rebuild. It cannot claim universal pagination or replace a visual/assistive-technology check. No CI browser dependency is implied. |
| Parallel, optional | Review the simplest way to share pinned prose CSS or tokens with Foundry's static documentation export using the fictional Field Notes pages. | In scratch output compare headings, focus, images/captions, narrow code and tables, print and offline links. Do not apply global dashboard CSS to prose by default. Tesserae owns reusable styles; Foundry owns structure, conversion and evidence. No version, package export or default-renderer change is part of this comparison. |
| Later, conditional | Exercise custom post routes in the existing [anonymous Jekyll shell](jekyll-article-proof.md) after the presentation work. Reuse the existing frozen profiles rather than adding another shell. | Verify previous/next links, canonical URLs and feed entry IDs separately at root and `/blog`; a bad prefix or broken neighbour must fail. Record which profiles actually ran. Without a compatible pinned environment, stop at the existing recorded checks. This cannot approve a real blog move, redirects, hosted Pages or a framework port. |

Keep HTML/CSS offline and preserve the existing JSON and CSS entry points.
Only a demonstrated consumer need should prompt an adapter or schema proposal.
No real site, operational data or external assets are needed for these tasks.

## Delivered slices and open limits

1. **Foundation (this slice):** original semantic tokens, eight inert components, two synthetic layouts, deterministic renderer and injection/bounds tests. Independent review required; visual QA remains unverified.
2. **Integration proof:** map a small supported Foundry model subset with explicit errors for unsupported charts/diagrams. Pin the dependency/artifact version, preserve Foundry hashes and drift checks, add roundtrip fixtures. Do not fork two independently evolving component catalogues. Status: [consumer fixtures](../test/fixtures/foundry/README.md) retain two hand-authored boundary cases and one byte-exact export produced by pinned Foundry. Local replay checks drift; the Node-only suite exercises the actual Tesserae CLI and fixed expectations. The adapter lives in Foundry.
3. **Component gallery and QA:** deterministic fixtures now cover every component, empty states, long text and all 12 theme/mode/density combinations. The recorded keyboard check is bounded; broader light/dark, print, contrast and assistive-technology review remains pending. Honour any existing preview restrictions; never claim visual coverage from structural tests.
4. **Higher-level components:** grouped evidence tables and metadata are now available as bounded plain-text HTML primitives. Future chart/diagram panels need accessible data/text alternatives and contract/privacy review.

Exports, filters and loading controls are not present. Future exports must define visible/all-row semantics and address CSV formula injection. Do not display decorative controls suggesting unsupported behaviour.

## Progressive framework adoption

- **Now:** shared vocabulary/themes, HTML/CSS renderer and hand-written no-JavaScript example, adapter boundaries documented.
- **Next larger pilot:** the experimental Jekyll header/post-summary proof uses built CSS and Liquid includes with synthetic fixtures. Nine builds now pass with the blog-pinned rendering subset at root, `/synthetic-preview` and `/blog`. The [compatibility gap map](blog-compatibility.md) records exact source revisions, local layout ownership and remaining Pages/plugin/route/style gates. Full Pages/blog compatibility and manual QA remain unverified; leave existing blog content and URLs untouched until explicitly migrated and verified.
- **Article styling:** scoped `.ts-prose` rules cover trusted authored HTML using the same tokens. A synthetic Jekyll post layout and expanded Markdown fixture pass the nine root/subpath builds and output contracts. This does not add rich HTML to the JSON model or replace a real blog's content, SEO/feed handling or theme integration review.
- **Head/post metadata:** a separate [anonymous SEO/feed fixture](jekyll-metadata-proof.md) passes sixteen root/subpath and development/production builds with pinned plugins, default and custom synthetic routes, page/site author precedence and one stylesheet owner. Route URLs and Atom entry IDs have separate checks; real redirects/subscription continuity remain unverified alongside attribution/layouts and presentation.
- **Pages activation:** the opt-in [Pages 232 profile](jekyll-pages-proof.md) passes the same sixteen cases on Ruby 3.3.11 with the default plugins plus SEO/feed, safe mode and no theme. Ruby 4 resolution fails on CommonMarker. Hosted/runtime parity, remaining plugin features and real blog ownership remain unverified.
- **Composed article shell:** the [anonymous article proof](jekyll-article-proof.md) now combines ordered native navigation, skip/main, article/site footers and prose with the metadata foundation. Sequence, single and empty cases cover default dated routes at root and `/blog`; the proof distinguishes real builds/activation from Node contracts. Use this existing composition for the next permitted presentation review instead of adding duplicate shell fixtures. Custom-route neighbours, real navigation/excerpts, redirects/subscriptions and browser/keyboard/print acceptance remain separate gates.
- **Article archive:** the [anonymous archive proof](jekyll-archive-proof.md) adds native article cards and descriptive read links with escaped plain-text descriptions by default. Rendered Jekyll excerpts require explicit boolean opt-in for trusted site-author content; arbitrary HTML is not sanitized. Populated/empty and opt-in boundary examples reuse the existing shell and frozen profiles. Real excerpt policy and presentation acceptance remain separate.
- **Then:** React and Solid implementations only when a concrete consumer warrants them; reuse token and fixture contracts rather than copy the HTML renderer.
- Expand to complex interactive applications progressively. Do not claim chart interactions, routing, exports, hydration or framework support from directories alone.
