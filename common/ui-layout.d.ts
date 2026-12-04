import type { ColorMode, Density, Direction, Theme } from './model.js';

export interface LayoutSlot<Content> {
  children?: Content | undefined;
}

export interface AppShellOptions {
  theme?: Theme | undefined;
  mode?: ColorMode | undefined;
  density?: Density | undefined;
  lang?: string | undefined;
  dir?: Direction | undefined;
}

export interface AppShellProps<Content> extends LayoutSlot<Content>, AppShellOptions {
  rail?: Content | undefined;
}

export interface PageLayoutProps<Content> extends LayoutSlot<Content> {
  as?: 'main' | 'section' | 'div' | undefined;
  label?: string | undefined;
}

export interface PageHeaderProps<Content> {
  title: string;
  description?: string | undefined;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  actions?: Content | undefined;
}

export type CurrentLink = boolean | 'page' | 'location';

export interface NavigationItem {
  label: string;
  href: string;
  current?: CurrentLink | undefined;
}

export interface NavigationGroup {
  label: string;
  items: readonly NavigationItem[];
}

export type NavigationProps = {
  label: string;
  variant?: 'inline' | 'rail' | undefined;
} & (
  | {items: readonly NavigationItem[]; groups?: undefined}
  | {groups: readonly NavigationGroup[]; items?: undefined}
);

export interface BreadcrumbItem extends Omit<NavigationItem, 'href'> {
  href?: string | undefined;
}

export interface BreadcrumbsProps {
  label?: string | undefined;
  items: readonly BreadcrumbItem[];
}

export interface GridProps<Content> extends LayoutSlot<Content> {
  columns?: 1 | 2 | 3 | 4 | undefined;
}

export interface SplitPaneResize {
  label: string;
  value: number;
  onChange: (primaryPercent: number) => void;
  min?: number | undefined;
  max?: number | undefined;
}

export interface SplitPaneProps<Content> extends LayoutSlot<Content> {
  secondary?: Content | undefined;
  orientation?: 'horizontal' | 'vertical' | undefined;
  resize?: SplitPaneResize | undefined;
}

export interface ToolbarProps<Content> extends LayoutSlot<Content> {
  label?: string | undefined;
}

export interface DisclosureProps<Content> extends LayoutSlot<Content> {
  summary: string;
  open?: boolean | undefined;
}

export function layoutHref(value: unknown): string;
export function navigationKeys<Item>(items: readonly Item[], identify: (item: Item) => string):
  {key: string; identity: string; item: Item}[];
export function shellAttributes(options: AppShellOptions): {
  'data-theme': Theme | undefined;
  'data-mode': ColorMode | undefined;
  'data-density': Density | undefined;
  lang: string | undefined;
  dir: Direction | undefined;
};
export function currentLink(value: unknown): 'page' | 'location' | undefined;
export function hasSlot(content: unknown): boolean;
export function splitResize(resize: unknown): Required<SplitPaneResize> | undefined;
