import type { ReactElement, ReactNode } from 'react';
import type {
  AppShellProps,
  BreadcrumbsProps,
  DisclosureProps,
  GridProps,
  LayoutSlot,
  NavigationProps,
  PageHeaderProps,
  PageLayoutProps,
  SplitPaneProps,
  ToolbarProps,
} from '../common/ui-layout.js';

export type {
  AppShellOptions,
  AppShellProps,
  BreadcrumbItem,
  BreadcrumbsProps,
  CurrentLink,
  DisclosureProps,
  GridProps,
  LayoutSlot,
  NavigationGroup,
  NavigationItem,
  NavigationProps,
  PageHeaderProps,
  PageLayoutProps,
  SplitPaneProps,
  SplitPaneResize,
  ToolbarProps,
} from '../common/ui-layout.js';

export function AppShell(props: AppShellProps<ReactNode>): ReactElement;
export function PageLayout(props: PageLayoutProps<ReactNode>): ReactElement;
export function PageHeader(props: PageHeaderProps<ReactNode>): ReactElement;
export function PageFooter(props: LayoutSlot<ReactNode>): ReactElement;
export function Navigation(props: NavigationProps): ReactElement;
export function Breadcrumbs(props: BreadcrumbsProps): ReactElement;
export function Stack(props: LayoutSlot<ReactNode>): ReactElement;
export function Cluster(props: LayoutSlot<ReactNode>): ReactElement;
export function Grid(props: GridProps<ReactNode>): ReactElement;
export function SplitPane(props: SplitPaneProps<ReactNode>): ReactElement;
export function Toolbar(props: ToolbarProps<ReactNode>): ReactElement;
export function Disclosure(props: DisclosureProps<ReactNode>): ReactElement;
export function Separator(): ReactElement;
