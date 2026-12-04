export function mountAnchoredPlacement(panel, trigger, {hideOffscreen = false, dismissOffscreen, fixed = false, gap = 0} = {}) {
  const document = trigger.ownerDocument;
  const view = document.defaultView;
  const margin = 6;

  function position() {
    const parent = fixed ? null : panel.offsetParent;
    if (fixed ? !panel.matches(':popover-open') : !parent) return;
    const {clientWidth: width, clientHeight: height} = document.documentElement;
    const anchor = trigger.getBoundingClientRect();
    const offscreen = anchor.right <= 0 || anchor.left >= width || anchor.bottom <= 0 || anchor.top >= height;
    if (offscreen && dismissOffscreen) {
      if (panel.contains(document.activeElement)) trigger.focus({preventScroll: true});
      dismissOffscreen();
      return false;
    }
    if (hideOffscreen) panel.style.visibility = offscreen ? 'hidden' : '';
    const below = height - margin - anchor.bottom - gap;
    const above = anchor.top - margin - gap;
    const viewportHeight = Math.max(0, height - 2 * margin);
    // Let a long interactive panel scroll on the roomier side of its trigger.
    const availableHeight = dismissOffscreen
      ? Math.min(viewportHeight, Math.max(48, above, below))
      : viewportHeight;
    panel.style.setProperty('--ts-overlay-width', `${Math.max(0, width - 2 * margin)}px`);
    panel.style.setProperty('--ts-overlay-height', `${availableHeight}px`);
    const rect = panel.getBoundingClientRect();
    const rtl = view.getComputedStyle(trigger).direction === 'rtl';
    const x = rtl ? anchor.right - rect.width : anchor.left;
    const y = rect.height > below && above > below ? anchor.top - gap - rect.height : anchor.bottom + gap;
    // Actual insets keep the panel out of the document's overflow area.
    const left = Math.max(margin, Math.min(x, width - margin - rect.width));
    const top = Math.max(margin, Math.min(y, height - margin - rect.height));
    if (parent) {
      const origin = parent.getBoundingClientRect();
      panel.style.left = `${left - origin.left - parent.clientLeft + parent.scrollLeft}px`;
      panel.style.top = `${top - origin.top - parent.clientTop + parent.scrollTop}px`;
    } else {
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
    }
  }

  panel.style.inset = 'auto';
  if (fixed) panel.style.margin = '0';
  if (position() === false) {
    panel.style.removeProperty('inset');
    if (fixed) panel.style.removeProperty('margin');
    return;
  }
  view.addEventListener('resize', position);
  view.addEventListener('scroll', position, true);
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(position) : undefined;
  observer?.observe(panel);
  observer?.observe(trigger);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', position);
    view.removeEventListener('scroll', position, true);
    for (const property of ['inset', 'left', 'top', '--ts-overlay-width', '--ts-overlay-height']) {
      panel.style.removeProperty(property);
    }
    if (fixed) panel.style.removeProperty('margin');
    if (hideOffscreen) panel.style.removeProperty('visibility');
  };
}

export function mountPopoverPlacement(panel, trigger) {
  const {ownerDocument: document} = panel;
  const view = document.defaultView;
  if (typeof panel.hidePopover !== 'function' || !('ontoggle' in panel)
    || typeof view.IntersectionObserver !== 'function' || typeof view.ResizeObserver !== 'function'
    || typeof view.requestAnimationFrame !== 'function') return;

  const isOpen = () => panel.matches(':popover-open');
  const dismiss = () => {
    if (isOpen()) panel.hidePopover();
  };
  const observer = new view.IntersectionObserver(entries => {
    const {width, height} = entries.at(-1).intersectionRect;
    if (!isOpen() || (width > 0 && height > 0)) return;
    if (panel.contains(document.activeElement)) trigger.focus({preventScroll: true});
    dismiss();
  }, {threshold: [0, Number.EPSILON]});
  let frame;
  let unmount;
  function cancelFrame() {
    if (frame === undefined) return;
    view.cancelAnimationFrame(frame);
    frame = undefined;
  }
  function stopPlacement() {
    cancelFrame();
    observer.disconnect();
    unmount?.();
    unmount = undefined;
  }
  function syncPlacement() {
    cancelFrame();
    if (!isOpen()) {
      stopPlacement();
      return;
    }
    if (unmount) return;
    unmount = mountAnchoredPlacement(panel, trigger, {fixed: true, gap: 6, dismissOffscreen: dismiss});
    if (unmount) observer.observe(trigger);
  }
  function beforeToggle(event) {
    if (event.newState !== 'open') return;
    // The native panel can be measured once open, before the next paint.
    cancelFrame();
    frame = view.requestAnimationFrame(syncPlacement);
  }

  panel.addEventListener('beforetoggle', beforeToggle);
  panel.addEventListener('toggle', syncPlacement);
  syncPlacement();
  return () => {
    panel.removeEventListener('beforetoggle', beforeToggle);
    panel.removeEventListener('toggle', syncPlacement);
    stopPlacement();
  };
}
