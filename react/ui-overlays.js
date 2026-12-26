import { focusMenuItem, mountFloatingMenu, watchMenuFocus } from '../common/ui-menu.js';
import { mountAnchoredPlacement, mountPopoverPlacement } from '../common/ui-placement.js';
import {createElement as h, useEffect, useId, useLayoutEffect, useRef, useState} from 'react';

function Modal({open, onOpenChange, title, children, closeLabel = 'Close', side}) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const node = dialog.current;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  function cancel(event) {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    onOpenChange?.(false);
  }

  function closed(event) {
    if (event.target === event.currentTarget && open && !event.currentTarget.open) onOpenChange?.(false);
  }

  return h('dialog', {
    ref: dialog, className: side ? 'ts-dialog ts-drawer' : 'ts-dialog',
    'data-side': side, 'aria-labelledby': titleId, onCancel: cancel, onClose: closed,
  },
  h('header', {className: 'ts-overlay-header'},
    h('h2', {id: titleId}, title),
    h('button', {type: 'button', className: 'ts-overlay-close', onClick: () => onOpenChange?.(false)}, closeLabel)),
  h('div', {className: 'ts-overlay-body'}, children));
}

export function Dialog(props) {
  return h(Modal, props);
}

export function Drawer({side = 'end', ...props}) {
  return h(Modal, {...props, side});
}

export function ActionMenu({label, items, accessibleLabel, floating = false}) {
  const triggerId = useId();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const menu = useRef(null);
  const startAtEnd = useRef(false);
  const targets = () => Array.from(menu.current.querySelectorAll('[role="menuitem"]'));

  useLayoutEffect(() => {
    if (!open) return;
    const unmount = floating ? mountFloatingMenu(menu.current, trigger.current, () => setOpen(false))
      : mountAnchoredPlacement(menu.current, trigger.current, {dismissOffscreen: () => setOpen(false)});
    if (!floating && !unmount) return;
    const stopFocusWatch = watchMenuFocus(root.current, menu.current, trigger.current, () => setOpen(false));
    const options = targets();
    focusItem(startAtEnd.current ? options.at(-1) : options[0]);
    const document = root.current.ownerDocument;
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss, true);
    return () => {
      stopFocusWatch();
      document.removeEventListener('pointerdown', dismiss, true);
      unmount?.();
    };
  }, [open, floating]);

  function focusItem(item) {
    if (!item) return;
    if (floating) item.focus();
    else focusMenuItem(menu.current, item);
  }

  function openMenu(last = false) {
    startAtEnd.current = last;
    setOpen(true);
  }

  function closeAndFocus() {
    setOpen(false);
    trigger.current.focus({preventScroll: !floating});
  }

  function triggerKey(event) {
    const context = floating && (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'));
    if (!context && !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const last = event.key === 'ArrowUp';
    if (open) focusItem(last ? targets().at(-1) : targets()[0]);
    else openMenu(last);
  }

  function menuKey(event) {
    const options = targets();
    const index = options.indexOf(menu.current.ownerDocument.activeElement);
    let next;
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        closeAndFocus();
        return;
      case 'Tab':
        if (event.shiftKey) {
          event.preventDefault();
          closeAndFocus();
        }
        return;
      case 'ArrowDown': next = options[(index + 1) % options.length]; break;
      case 'ArrowUp': next = options[(index - 1 + options.length) % options.length]; break;
      case 'Home': next = options[0]; break;
      case 'End': next = options.at(-1); break;
      default: {
        if (event.key.length !== 1 || event.key === ' ' || event.ctrlKey || event.metaKey || event.altKey) return;
        const search = event.key.toLowerCase();
        const after = options.slice(index + 1).concat(options.slice(0, index + 1));
        next = after.find(node => node.textContent.trim().toLowerCase().startsWith(search));
      }
    }
    if (next) {
      event.preventDefault();
      focusItem(next);
    }
  }

  return h('div', {ref: root, className: 'ts-action-menu'},
  h('button', {
    ref: trigger, id: triggerId, type: 'button', className: 'ts-action-menu-trigger', 'aria-label': accessibleLabel,
    disabled: items.length === 0, 'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': menuId,
    onClick: () => open ? setOpen(false) : openMenu(), onKeyDown: triggerKey,
    onContextMenu: floating ? event => {
      event.preventDefault();
      openMenu();
    } : undefined,
  }, label),
  h('div', {
    ref: menu, id: menuId, role: 'menu', className: 'ts-action-menu-list', hidden: !open,
    'aria-labelledby': triggerId, onKeyDown: menuKey,
    popover: floating ? 'manual' : undefined, 'data-floating': floating ? '' : undefined,
  }, items.map(item => h('button', {
    key: item.id, type: 'button', role: 'menuitem', tabIndex: -1, className: 'ts-action-menu-item',
    'aria-disabled': item.disabled || undefined,
    onClick: () => {
      if (item.disabled) return;
      closeAndFocus();
      item.onSelect();
    },
  }, item.label))));
}

function requireId(id) {
  if (typeof id !== 'string' || !id || /\s/u.test(id)) throw new TypeError('A nonempty id without whitespace is required');
}

export function Popover({id, label, anchored = false, children}) {
  const trigger = useRef(null);
  const panel = useRef(null);
  useEffect(() => {
    if (anchored) return mountPopoverPlacement(panel.current, trigger.current);
  }, [anchored]);
  requireId(id);
  return h('div', {className: 'ts-popover-root'},
    h('button', {ref: trigger, type: 'button', className: 'ts-popover-trigger', popoverTarget: id}, label),
    h('div', {ref: panel, id, popover: 'auto', role: 'region', className: 'ts-popover',
      'aria-label': label, 'data-anchored': anchored ? '' : undefined}, children));
}

export function Tabs({id, label = 'Tabs', items, value, onValueChange}) {
  requireId(id);
  const [focused, setFocused] = useState(null);
  const enabled = items.filter(item => !item.disabled);
  const selected = enabled.find(item => item.id === value)?.id ?? enabled[0]?.id;
  const tabStop = enabled.some(item => item.id === focused) ? focused : selected;
  const tabId = index => `${id}-tab-${index}`;
  const panelId = index => `${id}-panel-${index}`;

  function moveFocus(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const tab = event.currentTarget;
    const list = tab.parentElement;
    const tabs = Array.from(list.querySelectorAll('[role="tab"]:not(:disabled)'));
    const index = tabs.indexOf(tab);
    const rtl = list.ownerDocument.defaultView.getComputedStyle(list).direction === 'rtl';
    const step = (event.key === 'ArrowRight') !== rtl ? 1 : -1;
    const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1)
      : tabs[(index + step + tabs.length) % tabs.length];
    event.preventDefault();
    next?.focus();
  }

  return h('div', {className: 'ts-tabs'},
    h('div', {role: 'tablist', 'aria-label': label, className: 'ts-tab-list', onBlur: event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
    }}, items.map((item, index) => h('button', {
      key: item.id, type: 'button', role: 'tab', className: 'ts-tab', id: tabId(index),
      'aria-controls': panelId(index), 'aria-selected': item.id === selected,
      disabled: item.disabled, tabIndex: item.id === tabStop ? 0 : -1,
      onFocus: () => setFocused(item.id), onKeyDown: moveFocus,
      onClick: () => { if (item.id !== selected) onValueChange?.(item.id); },
    }, item.label))),
    items.map((item, index) => h('div', {
      key: item.id, role: 'tabpanel', className: 'ts-tab-panel', id: panelId(index),
      'aria-labelledby': tabId(index), hidden: item.id !== selected, tabIndex: 0,
    }, item.content)));
}

export function Tooltip({id, label, text}) {
  requireId(id);
  const trigger = useRef(null);
  const panel = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const visible = (hovered || focused) && !dismissed;

  useEffect(() => {
    if (!hovered && !focused) setDismissed(false);
  }, [hovered, focused]);

  useLayoutEffect(() => {
    if (!visible) return;
    const document = trigger.current.ownerDocument;
    const unmount = mountAnchoredPlacement(panel.current, trigger.current, {hideOffscreen: true});
    function dismiss(event) {
      if (event.key !== 'Escape') return;
      if (document.activeElement === trigger.current) {
        event.preventDefault();
        event.stopPropagation();
      }
      setDismissed(true);
    }
    document.addEventListener('keydown', dismiss, true);
    return () => {
      document.removeEventListener('keydown', dismiss, true);
      unmount();
    };
  }, [visible]);

  return h('span', {className: 'ts-tooltip', onPointerEnter: () => setHovered(true), onPointerLeave: () => setHovered(false)},
    h('button', {
      ref: trigger, type: 'button', className: 'ts-tooltip-trigger', 'aria-describedby': id,
      onFocus: () => setFocused(true), onBlur: () => setFocused(false),
    }, label),
    h('span', {ref: panel, id, role: 'tooltip', className: 'ts-tooltip-content', hidden: !visible}, text));
}

export function RowActionMenu({rowLabel, items, label = 'Actions'}) {
  return h(ActionMenu, {label, items, accessibleLabel: `${label}: ${rowLabel}`, floating: true});
}
