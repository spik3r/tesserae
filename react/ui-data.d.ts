import type { ReactElement, ReactNode } from 'react';
import type { BadgeProps, DataTableProps, EmptyStateProps, PanelProps, ViewStateProps } from '../common/ui-data.js';

export type {
  BadgeProps, BadgeTone, DataColumn, DataTableProps, EmptyStateProps, HeadingLevel, PanelProps,
  TableSelection, TableSort, TableValue, ViewStateKind, ViewStateProps,
} from '../common/ui-data.js';

export function DataTable<Row>(props: DataTableProps<Row, ReactNode>): ReactElement;
export function Badge(props: BadgeProps<ReactNode>): ReactElement;
export function Panel(props: PanelProps<ReactNode>): ReactElement;
export function EmptyState(props: EmptyStateProps<ReactNode>): ReactElement;
export function ViewState(props: ViewStateProps<ReactNode>): ReactElement;
