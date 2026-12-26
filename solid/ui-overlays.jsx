import { focusMenuItem, mountFloatingMenu, watchMenuFocus } from '../common/ui-menu.js';
import { mountAnchoredPlacement, mountPopoverPlacement } from '../common/ui-placement.js';
import {createEffect, createMemo, createSignal, createUniqueId, For, onCleanup} from 'solid-js';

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

  return (
    <dialog ref={dialog} class={props.side ? 'ts-dialog ts-drawer' : 'ts-dialog'} data-side={props.side}
      aria-labelledby={titleId} on:cancel={cancel} on:close={closed}>
      <header class="ts-overlay-header">
        <h2 id={titleId}>{props.title}</h2>
        <button type="button" class="ts-overlay-close" onClick={() => props.onOpenChange?.(false)}>
          {props.closeLabel === undefined ? 'Close' : props.closeLabel}
        </button>
      </header>
      <div class="ts-overlay-body">{props.children}</div>
    </dialog>
  );
}

export function Dialog(props) {
  return <Modal {...props}/>;
}

export function Drawer(props) {
  return <Modal {...props} side={props.side === undefined ? 'end' : props.side}/>;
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
    const unmount = props.floating ? mountFloatingMenu(menu, trigger, () => setOpen(false))
      : mountAnchoredPlacement(menu, trigger, {dismissOffscreen: () => setOpen(false)});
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
    if (props.floating) item.focus();
    else focusMenuItem(menu, item);
  }

  function openMenu(last = false) {
    startAtEnd = last;
    setOpen(true);
  }

  function closeAndFocus() {
    setOpen(false);
    trigger.focus({preventScroll: !props.floating});
  }

  function triggerKey(event) {
    const context = props.floating && (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'));
    if (!context && !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const last = event.key === 'ArrowUp';
    if (open()) focusItem(last ? targets().at(-1) : targets()[0]);
    else openMenu(last);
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

  return (
    <div ref={root} class="ts-action-menu">
      <button ref={trigger} id={triggerId} type="button" class="ts-action-menu-trigger" aria-label={props.accessibleLabel}
        disabled={props.items.length === 0} aria-haspopup="menu" aria-expanded={open()} aria-controls={menuId}
        onClick={() => open() ? setOpen(false) : openMenu()} onKeyDown={triggerKey}
        onContextMenu={event => { if (props.floating) { event.preventDefault(); openMenu(); } }}>{props.label}</button>
      <div ref={menu} id={menuId} role="menu" class="ts-action-menu-list" hidden={!open()}
        aria-labelledby={triggerId} onKeyDown={menuKey}
        popover={props.floating ? 'manual' : undefined} data-floating={props.floating ? '' : undefined}>
        <For each={[...itemsById().keys()]}>{id => {
          // Keep the old item readable until the keyed list disposes it on removal.
          const item = createMemo(previous => itemsById().get(id) ?? previous);
          return <button type="button" role="menuitem" tabindex="-1" class="ts-action-menu-item"
            aria-disabled={item().disabled || undefined} onClick={() => {
              const action = item();
              if (action.disabled) return;
              closeAndFocus();
              action.onSelect();
            }}>{item().label}</button>;
        }}</For>
      </div>
    </div>
  );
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
  return (
    <div class="ts-popover-root">
      <button ref={trigger} type="button" class="ts-popover-trigger" popovertarget={id()}>{props.label}</button>
      <div ref={panel} id={id()} popover="auto" role="region" class="ts-popover" aria-label={props.label}
        data-anchored={props.anchored ? '' : undefined}>{props.children}</div>
    </div>
  );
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
    const step = (event.key === 'ArrowRight') !== rtl ? 1 : -1;
    const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1)
      : tabs[(index + step + tabs.length) % tabs.length];
    event.preventDefault();
    next?.focus();
  }

  return (
    <div class="ts-tabs">
      <div role="tablist" aria-label={props.label === undefined ? 'Tabs' : props.label} class="ts-tab-list"
        on:focusout={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null); }}>
        <For each={itemIds()}>{(itemId, index) => {
          const item = trackItem(itemId);
          return <button type="button" role="tab" class="ts-tab" id={tabId(index())}
            aria-controls={panelId(index())} aria-selected={itemId === selected()}
            disabled={item().disabled} tabindex={itemId === tabStop() ? 0 : -1}
            on:focus={() => setFocused(itemId)} onKeyDown={moveFocus}
            onClick={() => { if (itemId !== selected()) props.onValueChange?.(itemId); }}>{item().label}</button>;
        }}</For>
      </div>
      <For each={itemIds()}>{(itemId, index) => {
        const item = trackItem(itemId);
        return <div role="tabpanel" class="ts-tab-panel" id={panelId(index())}
          aria-labelledby={tabId(index())} hidden={itemId !== selected()} tabindex="0">{item().content}</div>;
      }}</For>
    </div>
  );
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
    const unmount = mountAnchoredPlacement(panel, trigger, {hideOffscreen: true});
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

  return (
    <span class="ts-tooltip" on:pointerenter={() => setHovered(true)} on:pointerleave={() => setHovered(false)}>
      <button ref={trigger} type="button" class="ts-tooltip-trigger" aria-describedby={id()}
        on:focus={() => setFocused(true)} on:blur={() => setFocused(false)}>{props.label}</button>
      <span ref={panel} id={id()} role="tooltip" class="ts-tooltip-content" hidden={!visible()}>{props.text}</span>
    </span>
  );
}

export function RowActionMenu(props) {
  const label = () => props.label ?? 'Actions';
  return <ActionMenu label={label()} accessibleLabel={`${label()}: ${props.rowLabel}`} items={props.items} floating />;
}
