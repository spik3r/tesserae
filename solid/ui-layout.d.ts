import type { Component, JSX } from 'solid-js';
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

export const AppShell: Component<AppShellProps<JSX.Element>>;
export const PageLayout: Component<PageLayoutProps<JSX.Element>>;
export const PageHeader: Component<PageHeaderProps<JSX.Element>>;
export const PageFooter: Component<LayoutSlot<JSX.Element>>;
export const Navigation: Component<NavigationProps>;
export const Breadcrumbs: Component<BreadcrumbsProps>;
export const Stack: Component<LayoutSlot<JSX.Element>>;
export const Cluster: Component<LayoutSlot<JSX.Element>>;
export const Grid: Component<GridProps<JSX.Element>>;
export const SplitPane: Component<SplitPaneProps<JSX.Element>>;
export const Toolbar: Component<ToolbarProps<JSX.Element>>;
export const Disclosure: Component<DisclosureProps<JSX.Element>>;
export const Separator: Component;
