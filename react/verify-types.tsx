import type {ReactElement} from 'react';
import {
  Callout, Dashboard, GroupedTable, Metadata, Metric, Progress, Recommendations, Report, Section, Status, Table,
} from 'tesserae/react';
import type {DashboardModel, ReportModel} from 'tesserae/react';
import 'tesserae/framework.css';

const dashboard = {
  version: 'tesserae/v1',
  title: 'Fictional intake queue',
  components: [
    {type: 'metric', title: 'Awaiting handoff', value: 0},
    {type: 'metric', title: 'Prior shift', state: 'unknown'},
    {type: 'status', title: 'Handoff state', label: 'Open', tone: 'warning'},
    {type: 'progress', title: 'Review', label: 'Checks verified', value: 1, max: 3},
    {type: 'table', title: 'Counts', columns: ['Queue', 'Count'], rows: [['Intake', '0']], rowHeaders: true},
  ],
} as const satisfies DashboardModel;

const report = {
  ...dashboard,
  kind: 'report',
  components: [
    {type: 'section', title: 'Review', paragraphs: ['Fictional data']},
    {type: 'callout', title: 'Decision', text: 'Review the prior shift count'},
    {type: 'metadata', title: 'Scope', entries: [{label: 'Queue', value: 'Intake'}]},
    {type: 'grouped-table', title: 'Evidence', columns: ['Record'], groups: [{title: 'Open', rows: [['EX-1']]}]},
    {type: 'recommendations', title: 'Next steps', items: [{title: 'Verify count', action: 'Review handoff log'}]},
    ...dashboard.components,
  ],
} as const satisfies ReportModel;

export const layouts: readonly ReactElement[] = [
  <Dashboard model={dashboard} />,
  <Dashboard as="section" model={dashboard} headingLevel={2} />,
  <Report as="section" model={report} headingLevel={4} />,
];

export const cards = <>
  <Metric component={dashboard.components[0]} />
  <Metric component={dashboard.components[1]} lang="ar" />
  <Status component={dashboard.components[2]} />
  <Progress component={dashboard.components[3]} />
  <Table component={dashboard.components[4]} />
  <Section component={report.components[0]} />
  <Callout component={report.components[1]} />
  <Metadata component={report.components[2]} />
  <GroupedTable component={report.components[3]} />
  <Recommendations component={report.components[4]} />
</>;

// @ts-expect-error Report requires the explicit report kind.
<Report model={dashboard} />;
// @ts-expect-error Dashboard rejects a report model.
<Dashboard model={report} />;
// @ts-expect-error Dashboard's component list excludes report-only cards.
<Dashboard model={{...dashboard, components: [report.components[1]]}} />;
// @ts-expect-error A page needs two remaining native levels for cards and recommendation items.
<Dashboard model={dashboard} headingLevel={5} />;
// @ts-expect-error Page heading levels use numeric literals.
<Report model={report} headingLevel="2" />;
// @ts-expect-error A table needs a table model.
<Table component={dashboard.components[0]} />;
// @ts-expect-error An unknown measurement cannot carry a value.
<Metric component={{type: 'metric', title: 'Prior shift', state: 'unknown', value: 0}} />;
// @ts-expect-error A measured metric needs a value.
<Metric component={{type: 'metric', title: 'Intake count', state: 'value'}} />;

<Metric component={{type: 'metric', title: 'Nested', value: 0}} headingLevel={3} />;
// @ts-expect-error Only native numeric heading levels are supported.
<Metric component={{type: 'metric', title: 'Nested', value: 0}} headingLevel={7} />;
