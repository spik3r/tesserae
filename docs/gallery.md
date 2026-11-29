# Component gallery

Build with `npm run build:examples`; the committed entry point is
`examples/generated/gallery/index.html`. Each linked page is standalone HTML
with embedded styles. The index uses the repository's local stylesheet.
No JavaScript, remote assets or operational data are required.

The model in `examples/gallery-model.js` deliberately includes every public
component, empty collections, zero versus missing/unknown/not-applicable metrics,
zero/partial/full progress, long words, Unicode and escaped markup. The same
model is rendered for every shared theme, mode and density option. `auto`
follows the browser's preferred colour scheme; it is not a third palette.

The separate `examples/rtl-report.json` fixture supplies anonymous fictional Arabic text with `lang: ar` and `dir: rtl`, mixed-script references and native English fallback labels. `npm run build:examples` creates `examples/generated/rtl-report-slate.html` and `examples/generated/rtl-report-sand.html`. Structural tests also render this model across all 12 theme/mode/density combinations; the two committed reports are additional manual-review fixtures, not additions to the English gallery matrix.

`html/prose-example.html` is a separate authored-HTML fixture for `.ts-prose`: nested lists, heading levels, a quote, local links and escaped inline/fenced-style code. The synthetic Jekyll post exercises corresponding Markdown output. Neither changes the JSON component gallery or proves visual compatibility.

## Automated checks

Tests enforce component and variant coverage, deterministic output, literal
text escaping, absence of executable/remote content in rendered variants, and
committed gallery output matching the generator. Existing renderer bounds and
semantic/contrast tests still apply. CI rebuilds all examples once per Node
matrix entry and rejects drift; no additional workflow is needed.

## Recorded keyboard check

On 29 November 2026, the examples at revision
`78e53a052bb459d3f06457d17277c33e6671abc7` were checked in headless
Chromium 159.0.8154.6 with Playwright 1.65.1.

- [Slate light, comfortable](../examples/generated/gallery/slate-light-comfortable.html):
  at 360 and 1280 CSS pixels, Tab reached the four named table regions in
  the order shown below. All four had a computed solid 3 px focus outline.
  At 360 px, ArrowRight scrolled the first table region without moving the
  page horizontally; at 1280 px the table fit.
- [Arabic slate report](../examples/generated/rtl-report-slate.html): at
  360 CSS pixels, both named table regions received Tab focus with the same
  outline. ArrowLeft scrolled the first region without moving the page
  horizontally.
- As a negative control, removing the first gallery region from the tab
  order made the actual keyboard check fail at the first stop.

This covers only those example pages, widths and one browser engine. It
does not certify the index, all variants, print, assistive technology, or
how the outline looks on a physical display.

## Manual review checklist

When browser review is permitted, inspect:

- Narrow and wide viewports: long words, table overflow and readable text.
- Light, dark and both system preferences for auto; both densities and themes.
- Keyboard navigation and visible focus on the gallery index links. Open a
  gallery page at about 360 CSS pixels, then Tab through Fictional evidence,
  Invented group A, Reviewed empty group and Empty table in that order. Check
  the focus outline, and use the arrow keys to scroll an overflowing table
  without moving the page horizontally. Repeat at a wide viewport and in the
  RTL fixture; use the direction that reveals more columns.
- Heading, caption, row-header, definition-list and progress announcements with
  assistive technology, including empty states and metric absence values.
- Print preview: repeated table headings, sensible breaks and contrast.
- Forced colours and enlarged text, without relying on status colour alone.
- RTL reports: inline-start callout borders, table/column order, captions, list markers, mixed-script references and English fallback announcements. Have an Arabic reader review the synthetic wording separately; fixture generation is not translation verification.
- Authored prose: heading spacing, nested-list indentation, quote borders, code wrapping, visited links, keyboard-focus outlines and page breaks. Inspect both palettes, densities and directions when permitted.

Record browser/device, variant and observed result for each actual check.
Structural tests and the existence of these fixtures do not certify visual,
print or assistive-technology behaviour. Existing preview restrictions must be
honoured; do not bypass a denied preview to complete this checklist.
