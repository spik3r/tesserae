export type TableValue = string | number | boolean | null | undefined;
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type BadgeTone = 'neutral' | 'positive' | 'warning' | 'negative';
export type ViewStateKind = 'loading' | 'error' | 'empty' | 'ready' | 'stale';
export interface TableSort {
  id: string;
  direction: 'ascending' | 'descending';
}

export interface TableSelection<Row> {
  selectedIds: readonly string[];
  onChange(selectedIds: string[]): void;
  isRowSelectable?(row: Row): boolean;
  selectAllLabel?: string;
  getRowLabel?(row: Row, rowLabel: string): string;
}

export interface DataColumn<Row, Content> {
  id: string;
  label: string;
  value(row: Row): TableValue;
  render?(row: Row): Content;
  sortable?: boolean;
  rowHeader?: boolean;
}

export interface DataTableProps<Row, Content> {
  id: string;
  caption: string;
  columns: readonly DataColumn<Row, Content>[];
  rows: readonly Row[];
  getRowId(row: Row): string;
  getRowDetail?(row: Row): Content;
  getRowGroup?(row: Row): string;
  getRowActions?(row: Row, rowLabel: string): Content;
  actionsLabel?: string | undefined;
  searchLabel?: string;
  searchQuery?: string | undefined;
  onSearchChange?(query: string): void;
  searchMode?: 'local' | 'manual' | undefined;
  sortState?: TableSort | null | undefined;
  onSortChange?(sort: TableSort): void;
  sortMode?: 'local' | 'manual' | undefined;
  selection?: TableSelection<Row> | undefined;
  emptyLabel?: string;
  detailLabel?: string;
  layout?: 'scroll' | 'fit' | undefined;
}

export interface BadgeProps<Content> {
  tone?: BadgeTone;
  children: Content;
}

export interface PanelProps<Content> {
  title?: string;
  headingLevel?: HeadingLevel;
  description?: string;
  actions?: Content;
  children?: Content;
}

export interface EmptyStateProps<Content> {
  title: string;
  headingLevel?: HeadingLevel;
  description?: string;
  action?: Content;
}

export interface ViewStateProps<Content> {
  state: ViewStateKind;
  title?: string;
  description?: string;
  action?: Content;
  onRetry?(): void;
  retryLabel?: string;
  children?: Content;
}
