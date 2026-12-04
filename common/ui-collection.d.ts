import type { HeadingLevel } from './ui-data.js';

export interface OverviewLayoutProps<Content> {
  header: Content;
  summary?: Content | undefined;
  context?: Content | undefined;
  children: Content;
}

export interface ContextNoticeProps<Content> {
  title: string;
  tone?: 'info' | 'warning' | undefined;
  children?: Content | undefined;
  action?: Content | undefined;
}

export interface SummaryItem {
  id: string;
  label: string;
  value: string | number;
  description?: string | undefined;
}

export interface SummaryStripProps {
  label: string;
  items: readonly SummaryItem[];
}

export interface RecordGroupProps<Content> {
  title: string;
  countLabel?: string | undefined;
  defaultOpen?: boolean | undefined;
  expandLabel?: string | undefined;
  collapseLabel?: string | undefined;
  children: Content;
}

export interface RecordIdentityProps {
  title: string;
  secondary?: string | undefined;
}

export interface DetailSection<Content> {
  id: string;
  title: string;
  content: Content;
}

export interface DetailGridProps<Content> {
  sections: readonly DetailSection<Content>[];
  headingLevel?: HeadingLevel | undefined;
}

export type CsvCell = string | number | boolean | null | undefined;

export interface CollectionCsv {
  filename?: string | undefined;
  headers: readonly string[];
  rows: readonly (readonly CsvCell[])[];
}

export interface CollectionToolbarProps {
  label?: string | undefined;
  groupsId?: string | undefined;
  csv?: CollectionCsv | undefined;
  print?: boolean | undefined;
  expandLabel?: string | undefined;
  collapseLabel?: string | undefined;
  csvLabel?: string | undefined;
  printLabel?: string | undefined;
}

export function createCollectionCsv(headers: readonly string[], rows: readonly (readonly CsvCell[])[]): string;

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string | undefined;
  previousLabel?: string | undefined;
  nextLabel?: string | undefined;
  getPageLabel?: ((page: number) => string) | undefined;
}

export interface AppliedFilter {
  id: string;
  label: string;
}

export interface AppliedFiltersProps {
  items: readonly AppliedFilter[];
  onRemove: (id: string) => void;
  onClear?: (() => void) | undefined;
  label?: string | undefined;
  clearLabel?: string | undefined;
  getRemoveLabel?: ((filter: AppliedFilter) => string) | undefined;
}
