import type { JSX } from 'solid-js';
import type { AppliedFiltersProps, PaginationProps, CollectionToolbarProps, OverviewLayoutProps, ContextNoticeProps, SummaryStripProps, RecordGroupProps, RecordIdentityProps, DetailGridProps } from '../common/ui-collection.js';

export type * from '../common/ui-collection.js';

export function OverviewLayout(props: OverviewLayoutProps<JSX.Element>): JSX.Element;
export function ContextNotice(props: ContextNoticeProps<JSX.Element>): JSX.Element;
export function SummaryStrip(props: SummaryStripProps): JSX.Element;
export function RecordGroup(props: RecordGroupProps<JSX.Element>): JSX.Element;
export function RecordIdentity(props: RecordIdentityProps): JSX.Element;
export function DetailGrid(props: DetailGridProps<JSX.Element>): JSX.Element;
export { createCollectionCsv } from '../common/ui-collection.js';
export function CollectionToolbar(props: CollectionToolbarProps): JSX.Element;
export function Pagination(props: PaginationProps): JSX.Element;
export function AppliedFilters(props: AppliedFiltersProps): JSX.Element;
