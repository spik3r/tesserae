# App components

Import the interactive building blocks from `tesserae/react/ui` or
`tesserae/solid/ui`. Load `tesserae/framework.css`. `AppShell` applies
the theme scope. For individual controls, place a `.ts-scope` class on
their host.

| Pattern | Building blocks |
| --- | --- |
| App rail and workspace | `AppShell`, `PageLayout`, `PageHeader`, `PageFooter`, `Navigation`, `Breadcrumbs`, `SplitPane` |
| Composition and disclosure | `Stack`, `Cluster`, `Grid`, `Toolbar`, `Separator`, `Disclosure`, `Panel` |
| Actions and selection | `Button`, `LinkButton`, `ActionMenu`, `Select`, `Tabs`, `SegmentedControl` |
| Overlays | `Dialog`, `Drawer`, `Popover`, `Tooltip` |
| Forms | `Field`, `Input`, `Textarea`, `Checkbox`, `Switch`, `CheckboxGroup`, `RadioGroup` |
| Data and state | `DataTable`, `Badge`, `EmptyState`, `ViewState` |
| Collection overviews | `OverviewLayout`, `SummaryStrip`, `ContextNotice`, `RecordGroup`, `RecordIdentity`, `DetailGrid` |
| Collection navigation and filters | `Pagination`, `AppliedFilters` |
| Dashboard charts | `Gauge`, `BarChart`, `PieChart`, `TimelineChart` |
| Chart and editor workspaces | `ChartFrame` with a textual or tabular alternative, and `EditorFrame` with action and diagnostics slots |

Use the native input type for searches, dates, numbers, range sliders,
file pickers, and colour controls. Use a native `form` for submission.
`Input` and `Textarea` accept native props and associate their visible label,
help, and error text using the supplied ID. For a native control wrapped in
`Field`, `fieldAttributes` supplies the matching ID and message attributes.
For a non-labelable custom control, such as a contenteditable editor, opt in
to the custom label association on both the wrapper and the control:

```jsx
import { Field, customFieldAttributes } from 'tesserae/react/ui';

<Field custom id="workflow-title" label="Workflow title" description="Enter a title.">
  <div role="textbox" contentEditable {...customFieldAttributes('workflow-title', 'Enter a title.')} />
</Field>
```

The Solid export has the same API. `customFieldAttributes` associates the
visible label by ID while preserving help, error and validation attributes.
The host still owns the custom widget’s role, keyboard interaction, focus,
and disabled state; unlike a native label, the custom label does not focus
the widget when clicked. Prefer native controls when possible. Use unique IDs
in each document, including derived `-label` (custom), `-description` and
`-error` IDs. Give
each choice group its own form name. Choice values identify options within
a group or select.

`ActionMenu` runs commands, `Select` changes a field value, and `Popover`
can hold interactive content such as a filter form. A popover opens in the
center by default. Pass `anchored` to open it by its trigger and dismiss it
if scrolling fully clips the trigger. Before hydration or without the
browser APIs used for placement, the native centered popover is available.
`Dialog` and `Drawer`
use native modal dialogs. Keep their open state in the host. Contents passed
as slots should use accessible native elements, including a name for any
icon-only button.

The host supplies theme choices, routes, data loading, permissions, domain
actions, and any custom plot or editing engine. Compose timeline or replay controls
from a toolbar, buttons, a native range input and a speed select. Build
workspace panels from split panes and disclosures. Supply chart data
alternatives through `ChartFrame` and editor announcements through
`EditorFrame`. [Menu button keyboard pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) ·
[Tabs keyboard pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)

## Compose an app page

The two entries share the same component names and props. This React example
uses host state for the dialog. In Solid, use a signal and pass its current
value to the same `open` prop.

```jsx
import { useState } from 'react';
import { AppShell, Button, Dialog, Navigation, PageHeader, PageLayout, Panel, Stack } from 'tesserae/react/ui';
import 'tesserae/framework.css';

export function Workspace() {
  const [open, setOpen] = useState(false);
  return (
    <AppShell theme="sand" mode="auto" rail={
      <Navigation label="Workspace" variant="rail" items={[
        {label: 'Overview', href: '#overview', current: 'page'},
        {label: 'Details', href: '#details'},
      ]} />
    }>
      <PageLayout>
        <PageHeader title="Workspace" actions={<Button onClick={() => setOpen(true)}>Options</Button>} />
        <Stack>
          <section id="overview"><Panel title="Overview">Current records</Panel></section>
          <section id="details"><Panel title="Details">Review notes</Panel></section>
        </Stack>
        <Dialog title="Options" open={open} onOpenChange={setOpen}>
          <p>Workspace options belong to the host.</p>
        </Dialog>
      </PageLayout>
    </AppShell>
  );
}
```

Use the default `PageLayout` when it provides the document's `<main>`, as in
the standalone example. If your host already renders a `<main>`, keep that
landmark and make the embedded workspace a named section instead:

```jsx
<main id="content">
  <h1>Host page</h1>
  <AppShell>
    <PageLayout as="section" label="Review workspace">
      <PageHeader title="Review workspace" headingLevel={2} />
      {/* Workspace content */}
    </PageLayout>
  </AppShell>
</main>
```

`AppShell` does not provide a `<main>`. Set the workspace heading level
separately to match the host's outline.

`Navigation` accepts a flat list or named groups. `SplitPane` accepts a
secondary slot and an optional labelled resize control. Its React and Solid
APIs take the primary pane percentage and report changes to the host.

Pass unique row and column IDs to `DataTable`. Its search matches the
display-independent column values. Sortable columns use stable input-order
ties, including within named row groups. A detail slot can expose additional
content in a full-width row. See [Name row controls](#name-row-controls)
for how to distinguish records with similar titles.

The existing `tesserae/react` and `tesserae/solid` report entries continue
to accept the deterministic presentation model. The app entries take
caller-supplied content, callbacks and state.

## Browser checks

A composed workspace passed in Chromium 141 at 360 px wide and at
1280 × 720, 1440 × 900, and 1920 × 1080 in both frameworks. The desktop
checks covered the side-by-side rail and split panes, keyboard resizing,
table filtering, native form reset, and Escape returning focus to the
dialog opener. The page fit the viewport without horizontal overflow.

To replay the overlay checks in both frameworks, run these from the Tesserae
checkout after installing its test dependencies. Point to a project with
`esbuild` and `playwright` installed and a Chromium build available to Playwright.

```sh
node scripts/verify-floating-row-menu.mjs --deps-manifest /absolute/path/to/package.json
node scripts/verify-action-menu-placement.mjs --deps-manifest /absolute/path/to/package.json
node scripts/verify-popover-placement.mjs --deps-manifest /absolute/path/to/package.json
node scripts/verify-tooltip-placement.mjs --deps-manifest /absolute/path/to/package.json
```

The row menu check covers clipping, scroll position, keyboard and outside
dismissal, and simulated browser fallback. The action menu check covers
viewport edges, internal scrolling, and keyboard and outside dismissal.
The popover check covers placement, keyboard and form interaction, and
clipping by a scroll container.
The tooltip check covers viewport edges, text wrapping, hover, keyboard
dismissal, scroll, and resize. The browser tools are optional.

To check A4 printouts of reports and timelines, install Poppler so that
`pdfinfo` and `pdftotext` are on your path, then run with a Playwright manifest.

```sh
node scripts/verify-framework-print.mjs --playwright-manifest /absolute/path/to/package.json
```

The timeline browser replay uses a Playwright project with Chromium installed.
It checks label space, bucket alignment, and full table labels at narrow and
wide viewport widths in both text directions.

```sh
node scripts/verify-timeline-labels.mjs --playwright-manifest /absolute/path/to/package.json
```

## Design a collection view

Use `OverviewLayout` inside `AppShell` and `PageLayout`. Put a page title and
the most useful action in its header. Use `SummaryStrip` for a few labelled
values and reserve `ContextNotice` for information that changes how readers
should interpret them. Supply a number for a measured zero and text such as
“Unrecorded” when there is no measurement. The strip displays supplied values
in source order.

Use `RecordGroup` for a group a reader can expand with a native disclosure.
Pass a complete count label such as “3 items”. `defaultOpen` sets its initial
state. Inside a table, `RecordIdentity` pairs the name with optional secondary
text. Put extra information behind `DataTable`’s visible Details button and
use `DetailGrid` to separate titled sections. Give each section a unique
`id` that stays the same across refreshes and reordering, such as a permanent
record ID, not its position or a changeable title. Its columns wrap with the
space available. `DataTable layout="fit"` opts a short table into tighter
spacing and
lets columns share the available space. Wider tables keep their named scroll
region.

```jsx
import {
  ContextNotice, OverviewLayout, PageHeader, RecordGroup, RecordIdentity, SummaryStrip,
} from 'tesserae/react/ui';
import 'tesserae/framework.css';

export function EquipmentOverview() {
  return (
    <OverviewLayout header={<PageHeader title="Equipment ledger" />}
      summary={<SummaryStrip label="Workshop at a glance" items={[
        {id: 'ready', label: 'Ready to lend', value: 2},
        {id: 'check', label: 'Last stock check', value: 'Unrecorded'},
      ]} />}
      context={<ContextNotice title="Stock count in progress">Storage notes are being checked.</ContextNotice>}>
      <RecordGroup title="Workshop kits" countLabel="1 item" defaultOpen>
        <RecordIdentity title="Glaze sample kit" secondary="Ceramics" />
      </RecordGroup>
    </OverviewLayout>
  );
}
```

Use the same JSX with the `tesserae/solid/ui` import in a Solid app.

## Add collection actions

Give the wrapper around your `RecordGroup` elements a unique ID and pass it
as `CollectionToolbar groupsId`. The toolbar expands or collapses those native
groups. Row details have their own state, and each group keeps its own visible
Expand or Collapse cue.

Use `getRowActions` to put a menu in the last column of a `DataTable`. The
callback receives the row and its accessible label. `RowActionMenu` works
with a click, right-click on its button, or Shift+F10 when that button has
focus. On browsers with native popovers, the menu opens above the table
scroll area. Escape returns focus to its button. Where intersection
observations are available, scrolling the button fully out of view closes the
menu and keeps the scroll position. [Native popovers](https://html.spec.whatwg.org/multipage/popover.html)

```jsx
<CollectionToolbar groupsId="workshop-groups" print csv={{
  filename: 'workshop-ledger',
  headers: ['Equipment', 'Status'],
  rows: kits.map(kit => [kit.name, kit.state]),
}} />

<DataTable {...tableProps} getRowActions={(kit, rowLabel) =>
  <RowActionMenu rowLabel={rowLabel} items={[
    {id: 'review', label: 'Mark for review', onSelect: () => markForReview(kit.id)},
  ]} />
} />
```

**CSV** writes the rows supplied to the toolbar. Pass the full export set
or a filtered set explicitly. The table's search and sort state do not
change the supplied export rows. `createCollectionCsv` also returns the
text for callers that handle their own downloads. It quotes fields and
prefixes common formula-like text with an apostrophe, so those strings
can differ from their source value in the CSV. [CSV format](https://www.rfc-editor.org/info/rfc4180/)

**Print / Save as PDF** opens the browser's print dialog. The print stylesheet
for collection overviews removes search and action controls and keeps visible
rows and open details. Use Expand all before printing to include closed
groups. Choose paper settings and Save as PDF in the browser.

## Charts and period comparisons

Use these components from either `tesserae/react/ui` or `tesserae/solid/ui`
with the framework stylesheet and theme scope.

| Component | Use |
| --- | --- |
| `Gauge` | Show one reading on a range. Set a base arc color and change it at configurable thresholds. |
| `BarChart` | Compare named values on a shared scale that includes zero. Negative bars extend from the other side of the zero line. |
| `PieChart` | Show the share of each category as a donut with a value legend. The chart uses finite nonnegative values. |
| `TimelineChart` | Plot the current period as a line or area with a dotted previous-period comparison on the same scale. |

Bar and pie items are `{id, label, value}`. Use stable IDs and a consistent
item order. All four charts accept a `formatValue` callback for units and
precision.

```jsx
<Gauge label="Buffer usage" value={68} max={100} color="#277a66"
  formatValue={value => `${value}%`}
  thresholds={[{from: 65, color: '#c57822'}, {from: 85, tone: 'danger'}]} />

<TimelineChart label="Service throughput" variant="area" periods={[
  {id: 'hour', label: 'This hour', points: [
    {label: ':00', current: 12, previous: 9},
    {label: ':15', current: 18, previous: 14},
    {label: ':30', current: null, previous: 21},
    {label: ':45', current: null, previous: 16},
  ]},
  {id: 'day', label: 'Today', points: todayByHour},
  {id: 'week', label: 'This week', points: thisWeekByDay},
]} />
```

Set `Gauge color` for the arc below the first threshold. Each threshold
starts at its inclusive `from` value in the gauge's units. The highest
matched threshold wins. Use a theme tone (`positive`, `warning`, or
`danger`) or a CSS color such as `#c57822`. When both are supplied, the color
sets the arc and the tone styles the numeric reading.

The timeline defaults to `variant="line"`. Set `variant="area"` to fill the
current series to zero. Each run of readings fills separately, so gaps
stay visible. The previous period stays a dotted line above the fill.

Each point is an equally spaced bucket, in time order. Align the previous
period by relative position so, for example, Tuesday in the current week
compares with Tuesday in the previous week. Use `null` for missing or
future current values and keep zero as a valid reading. The dotted series
can continue into the remaining buckets where previous values exist.
It shows measured history as a reference, with no forecast calculation.
The host supplies timezone, period boundaries, and aggregation.
The plotted labels may shorten to fit. The data table keeps every label in full.

The picker starts on the first period unless `defaultValue` is supplied.
Pass `value` and `onValueChange` to host the selection in app state.
Printouts name the selected period and include the data table when it is open.

## Browse a filtered collection

Set `searchLabel` to add a search input. By default the table owns the query
and searches the rows you supply. Pass `searchQuery` and `onSearchChange` to
move the query into app state. The input displays the host's current value.
Omit `searchLabel` to use your own search input with `searchQuery`.

For server search, set `searchMode="manual"` and supply the returned rows.
The table displays those rows without applying a second search. Its search
status reports how many rows are shown, while the host owns the full result
count.

Sortable columns order the supplied rows by default. Pass `sortState` and
`onSortChange` to move sorting into app state. The callback receives the
requested `{id, direction}`, and the heading announces the committed state.
Pass `null` to clear the sort. Column IDs absent from the current sortable
columns are ignored. For a read-only host-controlled sort, omit
`onSortChange` to display column headings without buttons. The active heading
shows an up or down marker in either case.

Set `sortMode="manual"` to keep the host's row order. Use the requested sort
to fetch the next page, then pass the sort used for the displayed rows as
`sortState`. In manual mode, the heading announces a sort only when the host
supplies one. Consecutive rows with the same group share a heading. A group
that occurs again later in the page gets another heading.

Use `Pagination` with a one-based page number and the total page count.
It shows the first page, last page, and nearby pages even when the full
collection is large. The host owns the active page and supplies the
displayed rows or fetches them from the server.
When a focused Previous or Next button reaches a boundary and becomes
disabled, focus moves to the current page button.

```jsx
<AppliedFilters items={activeFilters} onRemove={removeFilter}
  onClear={clearFilters} />
<DataTable {...tableProps} rows={visibleRows} searchLabel="Search equipment"
  searchQuery={query} onSearchChange={updateQuery} searchMode="manual"
  sortState={committedSort} onSortChange={requestSort} sortMode="manual" />
<Pagination label="Equipment pages" page={page}
  totalPages={totalPages} onPageChange={setPage} />
```

Use the host's query and sort to fetch each page and choose which rows go
into CSV.

Give each filter a stable `id` and a visible `label`, such as “Status:
Ready”. Removing a filter calls the host with its ID. After keyboard
removal, focus moves to an adjacent filter if one exists. Add `onClear`
to show a Clear all button. Reset or clamp the page when a query or filter
changes the result count.

### Name row controls

`DataTable` takes the row label from `value(row)` on the first column with
`rowHeader: true`. A custom `render(row)` does not change that label.
The label names the default selection checkbox and Details button.
Pass the label from `getRowActions(row, rowLabel)` to `RowActionMenu`
to identify the same job in the menu button’s accessible name.

If two jobs both say “Retry”, include the job number in the heading so a
reader can distinguish “Select Retry — job A17” from “Select Retry — job B42”.
The table keeps repeated labels as supplied.

```jsx
<DataTable id="jobs" caption="Job queue" rows={jobs}
  getRowId={job => job.id}
  columns={[{id: 'task', label: 'Task', rowHeader: true,
    value: job => `${job.task} — ${job.id}`}]}
  selection={{selectedIds, onChange: setSelectedIds}}
  getRowDetail={job => job.notes}
  getRowActions={(job, rowLabel) => <RowActionMenu rowLabel={rowLabel}
    items={[{id: 'review', label: 'Review', onSelect: () => review(job)}]} />} />
```

Use a stable, unique, nonblank string for each ID, such as `"job A17"`.
Choose one that makes sense when read aloud. If there is no row header or
its value is missing, empty or all whitespace, the controls use the row ID.
The fallback leaves the visible cell unchanged.

### Row selection

Pass `selection` to add native checkboxes. Keep `selectedIds` in app state
and accept requested changes through `onChange`. To supply your own accessible
names, use `selectAllLabel` and `getRowLabel(row, rowLabel)`.

For TypeScript host state, import `TableSelection<Row>` and `TableSort`
from `tesserae/react/ui` or `tesserae/solid/ui`.

```jsx
<DataTable {...tableProps} rows={visibleRows}
  selection={{selectedIds, onChange: setSelectedIds}} />
```

The header checkbox applies to the eligible rows the table displays after
filtering. It shows a mixed state when some eligible rows are selected and
is disabled when none are eligible. A select-all or clear-all request
preserves IDs from other pages, hidden rows, and ineligible rows. Existing
IDs keep their order, and newly selected IDs are appended in display order.

Set `selection.isRowSelectable(row)` to determine which rows can be
selected. Every row is eligible by default. Ineligible rows have disabled
checkboxes. If a selected row becomes ineligible, its checkbox stays checked
and disabled until the host removes that ID. The host decides when to prune
the selection and enforces permission checks for bulk operations.

For a paged collection, supply stable IDs across pages and decide when to
clear selection, such as when the user changes collections. Resolve the IDs
against the full dataset before running a bulk operation. The table only
knows about the rows you supply and the IDs you mark selected.
