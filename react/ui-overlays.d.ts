import type {ReactElement, ReactNode} from 'react';

export interface DialogProps {
  open: boolean;
  onOpenChange?: ((open: boolean) => void) | undefined;
  title: string;
  children?: ReactNode | undefined;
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
  children?: ReactNode | undefined;
}

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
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

export function Dialog(props: DialogProps): ReactElement;
export function Drawer(props: DrawerProps): ReactElement;
export function ActionMenu(props: ActionMenuProps): ReactElement;
export function Popover(props: PopoverProps): ReactElement;
export function Tabs(props: TabsProps): ReactElement;
export function Tooltip(props: TooltipProps): ReactElement;

export function RowActionMenu(props: {rowLabel: string; label?: string | undefined; items: readonly ActionMenuItem[]}): ReactElement;
