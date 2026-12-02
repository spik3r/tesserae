import type { Component } from 'solid-js';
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

export type * from '../common/model.js';

export const Dashboard: Component<PageProps<DashboardModel>>;
export const Report: Component<PageProps<ReportModel>>;
export const Metric: Component<CardProps<MetricComponent>>;
export const Status: Component<CardProps<StatusComponent>>;
export const Progress: Component<CardProps<ProgressComponent>>;
export const Table: Component<CardProps<TableComponent>>;
export const Section: Component<CardProps<SectionComponent>>;
export const Callout: Component<CardProps<CalloutComponent>>;
export const Metadata: Component<CardProps<MetadataComponent>>;
export const GroupedTable: Component<CardProps<GroupedTableComponent>>;
export const Recommendations: Component<CardProps<RecommendationsComponent>>;
