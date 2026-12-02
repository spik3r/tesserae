# A4 print check for framework reports

On 2 December 2026, Chromium 141.0.7390.37 printed the standalone HTML,
React 19.3.1 and Solid 1.9.14 report paths from Tesserae `55157c1` on macOS.
The print CSS used 10 pt `system-ui`, and Poppler identified the embedded
font as SFNS. The framework harness set A4 paper, 18 mm page margins and
zero body margin. In a consuming app, the host sets paper and margins.

The two weekly remediation snapshots each fit one page in all three
renderers. The synthetic report used the second snapshot with 84 identifiable
rows. Its table repeated the three column headings on each page.

| Page | Rows |
| --- | --- |
| 1 | QA-001 to QA-010 |
| 2 | QA-011 to QA-037 |
| 3 | QA-038 to QA-064 |
| 4 | QA-065 to QA-084 |

Poppler extraction preserved each row once and in order. The framework
outputs matched the corresponding HTML layout text. The state fixtures
printed explicit `Missing`, `Unknown` and measured `0` as separate values.
Omitting the first card removed the title and the `Missing` label while
retaining `Unknown` and `0`. Removing the table header failed the continuation
assertion. A visual review of both snapshots, the state examples and long
report pages checked header placement and legibility. The content was visible
across the reviewed page breaks.

An independent Chrome 158.0.8127.91 check compared HTML and Solid on macOS.
It matched the same page breaks and verified every row's values and status.
Its optional-card control removed a measured card while preserving the
three explicit metric states.

## Replay locally

Install Tesserae's development dependencies with `npm ci --ignore-scripts`.
Use a separate local installation of Playwright with Chromium installed.
The recorded run used Playwright 1.56.1. Put Poppler's `pdfinfo` and
`pdftotext` on `PATH`.

```sh
node scripts/verify-framework-print.mjs --playwright-manifest /absolute/path/to/playwright-project/package.json
```

The script prints its temporary output directory and reports row ranges
for each renderer. Open the generated PDFs or render them with `pdftoppm`
for visual review. The replay checks these fixtures in the chosen Chromium
build. Fonts, paper settings and pagination can vary across hosts.
