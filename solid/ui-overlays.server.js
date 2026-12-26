// Generated from solid/ui-overlays.jsx by node solid/build.mjs.
import { mergeProps as _$mergeProps } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { ssr as _$ssr } from "solid-js/web";
import { escape as _$escape } from "solid-js/web";
import { ssrAttribute as _$ssrAttribute } from "solid-js/web";
import { ssrHydrationKey as _$ssrHydrationKey } from "solid-js/web";
var _tmpl$ = ["<dialog", "><header class=\"ts-overlay-header\"><h2", ">", "</h2><button type=\"button\" class=\"ts-overlay-close\">", "</button></header><div class=\"ts-overlay-body\">", "</div></dialog>"],
  _tmpl$2 = ["<div", " class=\"ts-action-menu\"><button", " type=\"button\" class=\"ts-action-menu-trigger\"", "", " aria-haspopup=\"menu\"", ">", "</button><div", " role=\"menu\" class=\"ts-action-menu-list\"", ">", "</div></div>"],
  _tmpl$3 = ["<button", " type=\"button\" role=\"menuitem\" tabindex=\"-1\" class=\"ts-action-menu-item\"", ">", "</button>"],
  _tmpl$4 = ["<div", " class=\"ts-popover-root\"><button type=\"button\" class=\"ts-popover-trigger\"", ">", "</button><div", " popover=\"auto\" role=\"region\" class=\"ts-popover\"", ">", "</div></div>"],
  _tmpl$5 = ["<div", " class=\"ts-tabs\"><div role=\"tablist\"", " class=\"ts-tab-list\">", "</div><!--$-->", "<!--/--></div>"],
  _tmpl$6 = ["<button", " type=\"button\" role=\"tab\" class=\"ts-tab\"", "", ">", "</button>"],
  _tmpl$7 = ["<div", " role=\"tabpanel\" class=\"ts-tab-panel\"", "", " tabindex=\"0\">", "</div>"],
  _tmpl$8 = ["<span", " class=\"ts-tooltip\"><button type=\"button\" class=\"ts-tooltip-trigger\"", ">", "</button><span", " role=\"tooltip\" class=\"ts-tooltip-content\"", ">", "</span></span>"];
import { focusMenuItem, mountFloatingMenu, watchMenuFocus } from '../common/ui-menu.js';
import { mountAnchoredPlacement, mountPopoverPlacement } from '../common/ui-placement.js';
import { createEffect, createMemo, createSignal, createUniqueId, For, onCleanup } from 'solid-js';
function Modal(props) {
  let dialog;
  const titleId = createUniqueId();
  createEffect(() => {
    if (props.open && !dialog.open) dialog.showModal();
    if (!props.open && dialog.open) dialog.close();
  });
  function cancel(event) {
    if (event.target !== dialog) return;
    event.preventDefault();
    props.onOpenChange?.(false);
  }
  function closed(event) {
    if (event.target === dialog && props.open && !dialog.open) props.onOpenChange?.(false);
  }
  return _$ssr(_tmpl$, _$ssrHydrationKey() + _$ssrAttribute("class", props.side ? "ts-dialog ts-drawer" : "ts-dialog", false) + _$ssrAttribute("data-side", _$escape(props.side, true), false) + _$ssrAttribute("aria-labelledby", _$escape(titleId, true), false), _$ssrAttribute("id", _$escape(titleId, true), false), _$escape(props.title), props.closeLabel === undefined ? "Close" : _$escape(props.closeLabel), _$escape(props.children));
}
export function Dialog(props) {
  return _$createComponent(Modal, props);
}
export function Drawer(props) {
  return _$createComponent(Modal, _$mergeProps(props, {
    get side() {
      return _$memo(() => props.side === undefined)() ? 'end' : props.side;
    }
  }));
}
export function ActionMenu(props) {
  const triggerId = createUniqueId();
  const menuId = createUniqueId();
  const [open, setOpen] = createSignal(false);
  const itemsById = createMemo(() => new Map(props.items.map(item => [item.id, item])));
  let root;
  let trigger;
  let menu;
  let startAtEnd = false;
  const targets = () => Array.from(menu.querySelectorAll('[role="menuitem"]'));
  createEffect(() => {
    if (!open()) return;
    const unmount = props.floating ? mountFloatingMenu(menu, trigger, () => setOpen(false)) : mountAnchoredPlacement(menu, trigger, {
      dismissOffscreen: () => setOpen(false)
    });
    if (!props.floating && !unmount) return;
    const stopFocusWatch = watchMenuFocus(root, menu, trigger, () => setOpen(false));
    const options = targets();
    focusItem(startAtEnd ? options.at(-1) : options[0]);
    const document = root.ownerDocument;
    function dismiss(event) {
      if (!root.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss, true);
    onCleanup(() => {
      stopFocusWatch();
      document.removeEventListener('pointerdown', dismiss, true);
      unmount?.();
    });
  });
  function focusItem(item) {
    if (!item) return;
    if (props.floating) item.focus();else focusMenuItem(menu, item);
  }
  function openMenu(last = false) {
    startAtEnd = last;
    setOpen(true);
  }
  function closeAndFocus() {
    setOpen(false);
    trigger.focus({
      preventScroll: !props.floating
    });
  }
  function triggerKey(event) {
    const context = props.floating && (event.key === 'ContextMenu' || event.shiftKey && event.key === 'F10');
    if (!context && !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const last = event.key === 'ArrowUp';
    if (open()) focusItem(last ? targets().at(-1) : targets()[0]);else openMenu(last);
  }
  function menuKey(event) {
    const options = targets();
    const index = options.indexOf(menu.ownerDocument.activeElement);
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
      case 'ArrowDown':
        next = options[(index + 1) % options.length];
        break;
      case 'ArrowUp':
        next = options[(index - 1 + options.length) % options.length];
        break;
      case 'Home':
        next = options[0];
        break;
      case 'End':
        next = options.at(-1);
        break;
      default:
        {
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
  return _$ssr(_tmpl$2, _$ssrHydrationKey(), _$ssrAttribute("id", _$escape(triggerId, true), false), _$ssrAttribute("aria-label", _$escape(props.accessibleLabel, true), false), _$ssrAttribute("disabled", props.items.length === 0, true), _$ssrAttribute("aria-expanded", _$escape(open(), true), false) + _$ssrAttribute("aria-controls", _$escape(menuId, true), false), _$escape(props.label), _$ssrAttribute("id", _$escape(menuId, true), false), _$ssrAttribute("hidden", !open(), true) + _$ssrAttribute("aria-labelledby", _$escape(triggerId, true), false) + _$ssrAttribute("popover", props.floating ? "manual" : _$escape(undefined, true), false) + _$ssrAttribute("data-floating", props.floating ? "" : _$escape(undefined, true), false), _$escape(_$createComponent(For, {
    get each() {
      return [...itemsById().keys()];
    },
    children: id => {
      // Keep the old item readable until the keyed list disposes it on removal.
      const item = createMemo(previous => itemsById().get(id) ?? previous);
      return _$ssr(_tmpl$3, _$ssrHydrationKey(), _$ssrAttribute("aria-disabled", _$escape(item().disabled || undefined, true), false), _$escape(item().label));
    }
  })));
}
function requireId(id) {
  if (typeof id !== 'string' || !id || /\s/u.test(id)) throw new TypeError('A nonempty id without whitespace is required');
  return id;
}
export function Popover(props) {
  const id = createMemo(() => requireId(props.id));
  let trigger;
  let panel;
  createEffect(() => {
    if (!props.anchored) return;
    const unmount = mountPopoverPlacement(panel, trigger);
    if (unmount) onCleanup(unmount);
  });
  return _$ssr(_tmpl$4, _$ssrHydrationKey(), _$ssrAttribute("popovertarget", _$escape(id(), true), false), _$escape(props.label), _$ssrAttribute("id", _$escape(id(), true), false), _$ssrAttribute("aria-label", _$escape(props.label, true), false) + _$ssrAttribute("data-anchored", props.anchored ? "" : _$escape(undefined, true), false), _$escape(props.children));
}
export function Tabs(props) {
  const [focused, setFocused] = createSignal(null);
  const id = createMemo(() => requireId(props.id));
  const itemsById = createMemo(() => new Map(props.items.map(item => [item.id, item])));
  const itemIds = createMemo(() => [...itemsById().keys()]);
  const enabled = createMemo(() => props.items.filter(item => !item.disabled));
  const selected = createMemo(() => enabled().find(item => item.id === props.value)?.id ?? enabled()[0]?.id);
  const tabStop = createMemo(() => enabled().some(item => item.id === focused()) ? focused() : selected());
  const tabId = index => `${id()}-tab-${index}`;
  const panelId = index => `${id()}-panel-${index}`;
  function trackItem(itemId) {
    // Keep the old item readable until the keyed list disposes it on removal.
    return createMemo(previous => itemsById().get(itemId) ?? previous);
  }
  function moveFocus(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const tab = event.currentTarget;
    const list = tab.parentElement;
    const tabs = Array.from(list.querySelectorAll('[role="tab"]:not(:disabled)'));
    const index = tabs.indexOf(tab);
    const rtl = list.ownerDocument.defaultView.getComputedStyle(list).direction === 'rtl';
    const step = event.key === 'ArrowRight' !== rtl ? 1 : -1;
    const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs[(index + step + tabs.length) % tabs.length];
    event.preventDefault();
    next?.focus();
  }
  return _$ssr(_tmpl$5, _$ssrHydrationKey(), _$ssrAttribute("aria-label", props.label === undefined ? "Tabs" : _$escape(props.label, true), false), _$escape(_$createComponent(For, {
    get each() {
      return itemIds();
    },
    children: (itemId, index) => {
      const item = trackItem(itemId);
      return _$ssr(_tmpl$6, _$ssrHydrationKey(), _$ssrAttribute("id", _$escape(tabId(index()), true), false) + _$ssrAttribute("aria-controls", _$escape(panelId(index()), true), false) + _$ssrAttribute("aria-selected", _$escape(itemId, true) === _$escape(selected(), true), false), _$ssrAttribute("disabled", item().disabled, true) + _$ssrAttribute("tabindex", itemId === tabStop() ? 0 : -1, false), _$escape(item().label));
    }
  })), _$escape(_$createComponent(For, {
    get each() {
      return itemIds();
    },
    children: (itemId, index) => {
      const item = trackItem(itemId);
      return _$ssr(_tmpl$7, _$ssrHydrationKey(), _$ssrAttribute("id", _$escape(panelId(index()), true), false) + _$ssrAttribute("aria-labelledby", _$escape(tabId(index()), true), false), _$ssrAttribute("hidden", itemId !== selected(), true), _$escape(item().content));
    }
  })));
}
export function Tooltip(props) {
  const id = createMemo(() => requireId(props.id));
  const [hovered, setHovered] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  const [dismissed, setDismissed] = createSignal(false);
  const visible = createMemo(() => (hovered() || focused()) && !dismissed());
  let trigger;
  let panel;
  createEffect(() => {
    if (!hovered() && !focused()) setDismissed(false);
  });
  createEffect(() => {
    if (!visible()) return;
    const document = trigger.ownerDocument;
    const unmount = mountAnchoredPlacement(panel, trigger, {
      hideOffscreen: true
    });
    function dismiss(event) {
      if (event.key !== 'Escape') return;
      if (document.activeElement === trigger) {
        event.preventDefault();
        event.stopPropagation();
      }
      setDismissed(true);
    }
    document.addEventListener('keydown', dismiss, true);
    onCleanup(() => {
      document.removeEventListener('keydown', dismiss, true);
      unmount();
    });
  });
  return _$ssr(_tmpl$8, _$ssrHydrationKey(), _$ssrAttribute("aria-describedby", _$escape(id(), true), false), _$escape(props.label), _$ssrAttribute("id", _$escape(id(), true), false), _$ssrAttribute("hidden", !visible(), true), _$escape(props.text));
}
export function RowActionMenu(props) {
  const label = () => props.label ?? 'Actions';
  return _$createComponent(ActionMenu, {
    get label() {
      return label();
    },
    get accessibleLabel() {
      return `${label()}: ${props.rowLabel}`;
    },
    get items() {
      return props.items;
    },
    floating: true
  });
}
