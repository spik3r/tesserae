import type { JSX } from 'solid-js';
import type { BadgeProps, DataTableProps, EmptyStateProps, PanelProps, ViewStateProps } from '../common/ui-data.js';

export type {
  BadgeProps, BadgeTone, DataColumn, DataTableProps, EmptyStateProps, HeadingLevel, PanelProps,
  TableSelection, TableSort, TableValue, ViewStateKind, ViewStateProps,
} from '../common/ui-data.js';

export function DataTable<Row>(props: DataTableProps<Row, JSX.Element>): JSX.Element;
export function Badge(props: BadgeProps<JSX.Element>): JSX.Element;
export function Panel(props: PanelProps<JSX.Element>): JSX.Element;
export function EmptyState(props: EmptyStateProps<JSX.Element>): JSX.Element;
export function ViewState(props: ViewStateProps<JSX.Element>): JSX.Element;
