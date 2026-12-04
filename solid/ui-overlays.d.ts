import type {Component, JSX} from 'solid-js';

export interface DialogProps {
  open: boolean;
  onOpenChange?: ((open: boolean) => void) | undefined;
  title: string;
  children?: JSX.Element | undefined;
  closeLabel?: string | undefined;
}

export interface DrawerProps extends DialogProps {
  side?: 'start' | 'end' | undefined;
}

export interface ActionMenuItem {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean | undefined;
}

export interface ActionMenuProps {
  label: string;
  accessibleLabel?: string | undefined;
  floating?: boolean | undefined;
  items: readonly ActionMenuItem[];
}

export interface PopoverProps {
  id: string;
  label: string;
  anchored?: boolean | undefined;
  children?: JSX.Element | undefined;
}

export interface TabItem {
  id: string;
  label: string;
  content: JSX.Element;
  disabled?: boolean | undefined;
}

export interface TabsProps {
  id: string;
  label?: string | undefined;
  items: readonly TabItem[];
  value: string;
  onValueChange?: ((value: string) => void) | undefined;
}

export interface TooltipProps {
  id: string;
  label: string;
  text: string;
}

export const Dialog: Component<DialogProps>;
export const Drawer: Component<DrawerProps>;
export const ActionMenu: Component<ActionMenuProps>;
export const Popover: Component<PopoverProps>;
export const Tabs: Component<TabsProps>;
export const Tooltip: Component<TooltipProps>;

export function RowActionMenu(props: {rowLabel: string; label?: string | undefined; items: readonly ActionMenuItem[]}): JSX.Element;
