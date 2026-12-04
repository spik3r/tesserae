import type { ReactElement, ReactNode } from 'react';
import type { AppliedFiltersProps, PaginationProps, CollectionToolbarProps, OverviewLayoutProps, ContextNoticeProps, SummaryStripProps, RecordGroupProps, RecordIdentityProps, DetailGridProps } from '../common/ui-collection.js';

export type * from '../common/ui-collection.js';

export function OverviewLayout(props: OverviewLayoutProps<ReactNode>): ReactElement;
export function ContextNotice(props: ContextNoticeProps<ReactNode>): ReactElement;
export function SummaryStrip(props: SummaryStripProps): ReactElement;
export function RecordGroup(props: RecordGroupProps<ReactNode>): ReactElement;
export function RecordIdentity(props: RecordIdentityProps): ReactElement;
export function DetailGrid(props: DetailGridProps<ReactNode>): ReactElement;
export { createCollectionCsv } from '../common/ui-collection.js';
export function CollectionToolbar(props: CollectionToolbarProps): ReactElement;
export function Pagination(props: PaginationProps): ReactElement;
export function AppliedFilters(props: AppliedFiltersProps): ReactElement;
