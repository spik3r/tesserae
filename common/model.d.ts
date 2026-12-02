export type Theme = 'slate' | 'sand';
export type ColorMode = 'auto' | 'light' | 'dark';
export type Density = 'comfortable' | 'compact';
export type Direction = 'ltr' | 'rtl';
export type MetricState = 'missing' | 'unknown' | 'not-applicable';
export type StatusTone = 'neutral' | 'positive' | 'warning' | 'negative';

interface TitledComponent {
  title: string;
}

export type MetricComponent = TitledComponent & {
  type: 'metric';
  unit?: string | undefined;
  description?: string | undefined;
} & (
  | {state?: 'value' | null | undefined; value: number}
  | {state: MetricState; value?: undefined}
);

export interface StatusComponent extends TitledComponent {
  type: 'status';
  label: string;
  tone?: StatusTone | null | undefined;
}

export interface ProgressComponent extends TitledComponent {
  type: 'progress';
  label: string;
  value: number;
  max: number;
}

type TableRows = readonly (readonly string[])[];

interface TableFields {
  columns: readonly string[];
  description?: string | undefined;
  rowHeaders?: boolean | undefined;
}

export interface TableComponent extends TitledComponent, TableFields {
  type: 'table';
  rows: TableRows;
}

export interface MetadataComponent extends TitledComponent {
  type: 'metadata';
  entries: readonly {label: string; value: string}[];
}

export interface GroupedTableComponent extends TitledComponent, TableFields {
  type: 'grouped-table';
  groups: readonly {title: string; description?: string | undefined; rows: TableRows}[];
}

export interface SectionComponent extends TitledComponent {
  type: 'section';
  paragraphs: readonly string[];
}

export interface CalloutComponent extends TitledComponent {
  type: 'callout';
  text: string;
}

export interface RecommendationsComponent extends TitledComponent {
  type: 'recommendations';
  items: readonly {
    title: string;
    action: string;
    rationale?: string | undefined;
    owner?: string | undefined;
    status?: string | undefined;
  }[];
}

export type DashboardComponent = MetricComponent | StatusComponent | ProgressComponent | TableComponent;
export type ReportComponent =
  | DashboardComponent
  | MetadataComponent
  | GroupedTableComponent
  | SectionComponent
  | CalloutComponent
  | RecommendationsComponent;

interface PageModel {
  version: 'tesserae/v1';
  title: string;
  subtitle?: string | undefined;
  category?: string | null | undefined;
  footer?: string | null | undefined;
  theme?: Theme | null | undefined;
  mode?: ColorMode | null | undefined;
  density?: Density | null | undefined;
  lang?: string | undefined;
  dir?: Direction | undefined;
}

export interface DashboardModel extends PageModel {
  kind?: 'dashboard' | null | undefined;
  components: readonly DashboardComponent[];
}

export interface ReportModel extends PageModel {
  kind: 'report';
  components: readonly ReportComponent[];
}

export interface PageProps<Model extends DashboardModel | ReportModel> {
  model: Model;
  as?: 'main' | 'section' | undefined;
  headingLevel?: 1 | 2 | 3 | 4 | undefined;
}

export interface CardProps<Component extends ReportComponent> {
  component: Component;
  lang?: string | undefined;
}

export interface MetricProps extends CardProps<MetricComponent> {
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
}
