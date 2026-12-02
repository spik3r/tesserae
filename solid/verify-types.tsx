/** @jsxImportSource solid-js */
import { createSignal } from 'solid-js';
import type { Component, ComponentProps, JSX } from 'solid-js';
import {
  Callout, Dashboard, GroupedTable, Metadata, Metric, Progress, Recommendations, Report, Section, Status, Table,
} from 'tesserae/solid';
import type { DashboardModel, ReportModel, TableComponent } from 'tesserae/solid';
import 'tesserae/framework.css';

const table = {
  type: 'table', title: 'Evidence', columns: ['Name', 'Note'], rows: [['Example', 'Pending']], rowHeaders: true,
} as const satisfies TableComponent;
const dashboard = {
  version: 'tesserae/v1', title: 'Dashboard', components: [table, {type: 'metric', title: 'Count', value: 0}],
} as const satisfies DashboardModel;
const report = {
  version: 'tesserae/v1', kind: 'report', title: 'Report', lang: 'ar', dir: 'rtl', components: [
    table,
    {type: 'grouped-table', title: 'Evidence by group', columns: ['Reference'], groups: [{title: 'Open', rows: [['A']]}]},
    {type: 'recommendations', title: 'Actions', items: [{title: 'Confirm', action: 'Check the source'}]},
  ],
} as const satisfies ReportModel;

const DashboardView: Component<ComponentProps<typeof Dashboard>> = props => {
  const [model] = createSignal(props.model);
  return <Dashboard model={model()} as={props.as} headingLevel={props.headingLevel} />;
};
const app: JSX.Element = (
  <main>
    <DashboardView model={dashboard} as="section" headingLevel={2} />
    <Report model={report} as="section" headingLevel={4} />
    <Metric component={{type: 'metric', title: 'Previous month', state: 'unknown'}} />
    <Status component={{type: 'status', title: 'Service', label: 'Ready'}} />
    <Progress component={{type: 'progress', title: 'Run', label: 'Checks', value: 0, max: 10}} />
    <Table component={table} lang="ar" />
    <Section component={{type: 'section', title: 'Context', paragraphs: ['Draft']}} />
    <Callout component={{type: 'callout', title: 'Decision', text: 'Pending review'}} />
    <Metadata component={{type: 'metadata', title: 'Scope', entries: [{label: 'Team', value: 'Example'}]}} />
    <GroupedTable component={report.components[1]} />
    <Recommendations component={report.components[2]} />
  </main>
);
void app;

// @ts-expect-error A report model must use the report layout.
<Dashboard model={report} />;
// @ts-expect-error A report must declare its kind.
<Report model={dashboard} />;
// @ts-expect-error Only main and section wrappers are accepted.
<Dashboard model={dashboard} as="div" />;
// @ts-expect-error A page needs two more native heading ranks.
<Dashboard model={dashboard} headingLevel={5} />;
// @ts-expect-error A heading level is numeric.
<Report model={report} headingLevel="2" />;
// @ts-expect-error Unknown metric states cannot carry numeric values.
<Metric component={{type: 'metric', title: 'Total', state: 'unknown', value: 0}} />;
// @ts-expect-error A table component cannot be rendered as a status card.
<Status component={table} />;
// @ts-expect-error Table cells are plain-text strings.
<Table component={{type: 'table', title: 'Rows', columns: ['Name'], rows: [[1]]}} />;
// @ts-expect-error Optional language overrides accept strings or undefined.
<Recommendations component={report.components[2]} lang={null} />;

<Metric component={{type: 'metric', title: 'Nested', value: 0}} headingLevel={3} />;
// @ts-expect-error Only native numeric heading levels are supported.
<Metric component={{type: 'metric', title: 'Nested', value: 0}} headingLevel={7} />;
