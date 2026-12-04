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
