// Generated from solid/ui-overlays.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
import { delegateEvents as _$delegateEvents } from "solid-js/web";
import { getNextMarker as _$getNextMarker } from "solid-js/web";
import { setProperty as _$setProperty } from "solid-js/web";
import { mergeProps as _$mergeProps } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { className as _$className } from "solid-js/web";
import { effect as _$effect } from "solid-js/web";
import { getNextElement as _$getNextElement } from "solid-js/web";
import { runHydrationEvents as _$runHydrationEvents } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { insert as _$insert } from "solid-js/web";
import { addEventListener as _$addEventListener } from "solid-js/web";
import { setAttribute as _$setAttribute } from "solid-js/web";
import { use as _$use } from "solid-js/web";
var _tmpl$ = /*#__PURE__*/_$template(`<dialog><header class=ts-overlay-header><h2></h2><button type=button class=ts-overlay-close></button></header><div class=ts-overlay-body>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class=ts-action-menu><button type=button class=ts-action-menu-trigger aria-haspopup=menu></button><div role=menu class=ts-action-menu-list>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button role=menuitem tabindex=-1 class=ts-action-menu-item>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=ts-popover-root><button type=button class=ts-popover-trigger></button><div popover=auto role=region class=ts-popover>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=ts-tabs><div role=tablist class=ts-tab-list></div><!$><!/>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<button type=button role=tab class=ts-tab>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div role=tabpanel class=ts-tab-panel tabindex=0>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class=ts-tooltip><button type=button class=ts-tooltip-trigger></button><span role=tooltip class=ts-tooltip-content>`);
import { focusMenuItem, mountFloatingMenu } from '../common/ui-menu.js';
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
  return (() => {
    var _el$ = _$getNextElement(_tmpl$),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$2.nextSibling;
    _$addEventListener(_el$, "close", closed);
    _$addEventListener(_el$, "cancel", cancel);
    var _ref$ = dialog;
    typeof _ref$ === "function" ? _$use(_ref$, _el$) : dialog = _el$;
    _$setAttribute(_el$, "aria-labelledby", titleId);
    _$setAttribute(_el$3, "id", titleId);
    _$insert(_el$3, () => props.title);
    _el$4.$$click = () => props.onOpenChange?.(false);
    _$insert(_el$4, (() => {
      var _c$ = _$memo(() => props.closeLabel === undefined);
      return () => _c$() ? 'Close' : props.closeLabel;
    })());
    _$insert(_el$5, () => props.children);
    _$effect(_p$ => {
      var _v$ = props.side ? 'ts-dialog ts-drawer' : 'ts-dialog',
        _v$2 = props.side;
      _v$ !== _p$.e && _$className(_el$, _p$.e = _v$);
      _v$2 !== _p$.t && _$setAttribute(_el$, "data-side", _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    _$runHydrationEvents();
    return _el$;
  })();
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
    const options = targets();
    focusItem(startAtEnd ? options.at(-1) : options[0]);
    const document = root.ownerDocument;
    function dismiss(event) {
      if (!root.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss, true);
    onCleanup(() => {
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
  return (() => {
    var _el$6 = _$getNextElement(_tmpl$2),
      _el$7 = _el$6.firstChild,
      _el$8 = _el$7.nextSibling;
    _$addEventListener(_el$6, "focusout", event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    });
    var _ref$2 = root;
    typeof _ref$2 === "function" ? _$use(_ref$2, _el$6) : root = _el$6;
    _el$7.$$contextmenu = event => {
      if (props.floating) {
        event.preventDefault();
        openMenu();
      }
    };
    _el$7.$$keydown = triggerKey;
    _el$7.$$click = () => open() ? setOpen(false) : openMenu();
    var _ref$3 = trigger;
    typeof _ref$3 === "function" ? _$use(_ref$3, _el$7) : trigger = _el$7;
    _$setAttribute(_el$7, "id", triggerId);
    _$setAttribute(_el$7, "aria-controls", menuId);
    _$insert(_el$7, () => props.label);
    _el$8.$$keydown = menuKey;
    var _ref$4 = menu;
    typeof _ref$4 === "function" ? _$use(_ref$4, _el$8) : menu = _el$8;
    _$setAttribute(_el$8, "id", menuId);
    _$setAttribute(_el$8, "aria-labelledby", triggerId);
    _$insert(_el$8, _$createComponent(For, {
      get each() {
        return [...itemsById().keys()];
      },
      children: id => {
        // Keep the old item readable until the keyed list disposes it on removal.
        const item = createMemo(previous => itemsById().get(id) ?? previous);
        return (() => {
          var _el$9 = _$getNextElement(_tmpl$3);
          _el$9.$$click = () => {
            const action = item();
            if (action.disabled) return;
            closeAndFocus();
            action.onSelect();
          };
          _$insert(_el$9, () => item().label);
          _$effect(() => _$setAttribute(_el$9, "aria-disabled", item().disabled || undefined));
          _$runHydrationEvents();
          return _el$9;
        })();
      }
    }));
    _$effect(_p$ => {
      var _v$3 = props.accessibleLabel,
        _v$4 = props.items.length === 0,
        _v$5 = open(),
        _v$6 = !open(),
        _v$7 = props.floating ? 'manual' : undefined,
        _v$8 = props.floating ? '' : undefined;
      _v$3 !== _p$.e && _$setAttribute(_el$7, "aria-label", _p$.e = _v$3);
      _v$4 !== _p$.t && _$setProperty(_el$7, "disabled", _p$.t = _v$4);
      _v$5 !== _p$.a && _$setAttribute(_el$7, "aria-expanded", _p$.a = _v$5);
      _v$6 !== _p$.o && _$setProperty(_el$8, "hidden", _p$.o = _v$6);
      _v$7 !== _p$.i && _$setAttribute(_el$8, "popover", _p$.i = _v$7);
      _v$8 !== _p$.n && _$setAttribute(_el$8, "data-floating", _p$.n = _v$8);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined,
      i: undefined,
      n: undefined
    });
    _$runHydrationEvents();
    return _el$6;
  })();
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
  return (() => {
    var _el$0 = _$getNextElement(_tmpl$4),
      _el$1 = _el$0.firstChild,
      _el$10 = _el$1.nextSibling;
    var _ref$5 = trigger;
    typeof _ref$5 === "function" ? _$use(_ref$5, _el$1) : trigger = _el$1;
    _$insert(_el$1, () => props.label);
    var _ref$6 = panel;
    typeof _ref$6 === "function" ? _$use(_ref$6, _el$10) : panel = _el$10;
    _$insert(_el$10, () => props.children);
    _$effect(_p$ => {
      var _v$9 = id(),
        _v$0 = id(),
        _v$1 = props.label,
        _v$10 = props.anchored ? '' : undefined;
      _v$9 !== _p$.e && _$setAttribute(_el$1, "popovertarget", _p$.e = _v$9);
      _v$0 !== _p$.t && _$setAttribute(_el$10, "id", _p$.t = _v$0);
      _v$1 !== _p$.a && _$setAttribute(_el$10, "aria-label", _p$.a = _v$1);
      _v$10 !== _p$.o && _$setAttribute(_el$10, "data-anchored", _p$.o = _v$10);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined
    });
    return _el$0;
  })();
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
  return (() => {
    var _el$11 = _$getNextElement(_tmpl$5),
      _el$12 = _el$11.firstChild,
      _el$13 = _el$12.nextSibling,
      [_el$14, _co$] = _$getNextMarker(_el$13.nextSibling);
    _$addEventListener(_el$12, "focusout", event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
    });
    _$insert(_el$12, _$createComponent(For, {
      get each() {
        return itemIds();
      },
      children: (itemId, index) => {
        const item = trackItem(itemId);
        return (() => {
          var _el$15 = _$getNextElement(_tmpl$6);
          _el$15.$$click = () => {
            if (itemId !== selected()) props.onValueChange?.(itemId);
          };
          _el$15.$$keydown = moveFocus;
          _$addEventListener(_el$15, "focus", () => setFocused(itemId));
          _$insert(_el$15, () => item().label);
          _$effect(_p$ => {
            var _v$11 = tabId(index()),
              _v$12 = panelId(index()),
              _v$13 = itemId === selected(),
              _v$14 = item().disabled,
              _v$15 = itemId === tabStop() ? 0 : -1;
            _v$11 !== _p$.e && _$setAttribute(_el$15, "id", _p$.e = _v$11);
            _v$12 !== _p$.t && _$setAttribute(_el$15, "aria-controls", _p$.t = _v$12);
            _v$13 !== _p$.a && _$setAttribute(_el$15, "aria-selected", _p$.a = _v$13);
            _v$14 !== _p$.o && _$setProperty(_el$15, "disabled", _p$.o = _v$14);
            _v$15 !== _p$.i && _$setAttribute(_el$15, "tabindex", _p$.i = _v$15);
            return _p$;
          }, {
            e: undefined,
            t: undefined,
            a: undefined,
            o: undefined,
            i: undefined
          });
          _$runHydrationEvents();
          return _el$15;
        })();
      }
    }));
    _$insert(_el$11, _$createComponent(For, {
      get each() {
        return itemIds();
      },
      children: (itemId, index) => {
        const item = trackItem(itemId);
        return (() => {
          var _el$16 = _$getNextElement(_tmpl$7);
          _$insert(_el$16, () => item().content);
          _$effect(_p$ => {
            var _v$16 = panelId(index()),
              _v$17 = tabId(index()),
              _v$18 = itemId !== selected();
            _v$16 !== _p$.e && _$setAttribute(_el$16, "id", _p$.e = _v$16);
            _v$17 !== _p$.t && _$setAttribute(_el$16, "aria-labelledby", _p$.t = _v$17);
            _v$18 !== _p$.a && _$setProperty(_el$16, "hidden", _p$.a = _v$18);
            return _p$;
          }, {
            e: undefined,
            t: undefined,
            a: undefined
          });
          return _el$16;
        })();
      }
    }), _el$14, _co$);
    _$effect(() => _$setAttribute(_el$12, "aria-label", props.label === undefined ? 'Tabs' : props.label));
    return _el$11;
  })();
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
  return (() => {
    var _el$17 = _$getNextElement(_tmpl$8),
      _el$18 = _el$17.firstChild,
      _el$19 = _el$18.nextSibling;
    _$addEventListener(_el$17, "pointerleave", () => setHovered(false));
    _$addEventListener(_el$17, "pointerenter", () => setHovered(true));
    _$addEventListener(_el$18, "blur", () => setFocused(false));
    _$addEventListener(_el$18, "focus", () => setFocused(true));
    var _ref$7 = trigger;
    typeof _ref$7 === "function" ? _$use(_ref$7, _el$18) : trigger = _el$18;
    _$insert(_el$18, () => props.label);
    var _ref$8 = panel;
    typeof _ref$8 === "function" ? _$use(_ref$8, _el$19) : panel = _el$19;
    _$insert(_el$19, () => props.text);
    _$effect(_p$ => {
      var _v$19 = id(),
        _v$20 = id(),
        _v$21 = !visible();
      _v$19 !== _p$.e && _$setAttribute(_el$18, "aria-describedby", _p$.e = _v$19);
      _v$20 !== _p$.t && _$setAttribute(_el$19, "id", _p$.t = _v$20);
      _v$21 !== _p$.a && _$setProperty(_el$19, "hidden", _p$.a = _v$21);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$17;
  })();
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
_$delegateEvents(["click", "keydown", "contextmenu"]);
