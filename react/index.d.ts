import type {ReactElement} from 'react';
import type {
  CalloutComponent,
  CardProps,
  DashboardModel,
  GroupedTableComponent,
  MetadataComponent,
  MetricComponent,
  PageProps,
  ProgressComponent,
  RecommendationsComponent,
  ReportModel,
  SectionComponent,
  StatusComponent,
  TableComponent,
} from '../common/model.js';

export type {
  CalloutComponent,
  CardProps,
  ColorMode,
  DashboardComponent,
  DashboardModel,
  Density,
  Direction,
  GroupedTableComponent,
  MetadataComponent,
  MetricComponent,
  MetricState,
  PageProps,
  ProgressComponent,
  RecommendationsComponent,
  ReportComponent,
  ReportModel,
  SectionComponent,
  StatusComponent,
  StatusTone,
  TableComponent,
  Theme,
} from '../common/model.js';

export function Dashboard(props: PageProps<DashboardModel>): ReactElement;
export function Report(props: PageProps<ReportModel>): ReactElement;
export function Metric(props: CardProps<MetricComponent>): ReactElement;
export function Status(props: CardProps<StatusComponent>): ReactElement;
export function Progress(props: CardProps<ProgressComponent>): ReactElement;
export function Table(props: CardProps<TableComponent>): ReactElement;
export function Section(props: CardProps<SectionComponent>): ReactElement;
export function Callout(props: CardProps<CalloutComponent>): ReactElement;
export function Metadata(props: CardProps<MetadataComponent>): ReactElement;
export function GroupedTable(props: CardProps<GroupedTableComponent>): ReactElement;
export function Recommendations(props: CardProps<RecommendationsComponent>): ReactElement;
