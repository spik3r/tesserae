export function mountAnchoredPlacement(panel, trigger, {hideOffscreen = false, dismissOffscreen} = {}) {
  const document = trigger.ownerDocument;
  const view = document.defaultView;
  const margin = 6;

  function position() {
    const parent = panel.offsetParent;
    if (!parent) return;
    const {clientWidth: width, clientHeight: height} = document.documentElement;
    const anchor = trigger.getBoundingClientRect();
    const offscreen = anchor.right <= 0 || anchor.left >= width || anchor.bottom <= 0 || anchor.top >= height;
    if (offscreen && dismissOffscreen) {
      if (panel.contains(document.activeElement)) trigger.focus({preventScroll: true});
      dismissOffscreen();
      return false;
    }
    if (hideOffscreen) panel.style.visibility = offscreen ? 'hidden' : '';
    const below = height - margin - anchor.bottom;
    const above = anchor.top - margin;
    const viewportHeight = Math.max(0, height - 2 * margin);
    // Let a long menu scroll on the roomier side of its trigger.
    const availableHeight = dismissOffscreen
      ? Math.min(viewportHeight, Math.max(48, above, below))
      : viewportHeight;
    panel.style.setProperty('--ts-overlay-width', `${Math.max(0, width - 2 * margin)}px`);
    panel.style.setProperty('--ts-overlay-height', `${availableHeight}px`);
    const origin = parent.getBoundingClientRect();
    const rect = panel.getBoundingClientRect();
    const rtl = view.getComputedStyle(trigger).direction === 'rtl';
    const x = rtl ? anchor.right - rect.width : anchor.left;
    const y = rect.height > below && above > below ? anchor.top - rect.height : anchor.bottom;
    // Actual insets keep the panel out of the document's overflow area.
    const left = Math.max(margin, Math.min(x, width - margin - rect.width));
    const top = Math.max(margin, Math.min(y, height - margin - rect.height));
    panel.style.left = `${left - origin.left - parent.clientLeft + parent.scrollLeft}px`;
    panel.style.top = `${top - origin.top - parent.clientTop + parent.scrollTop}px`;
  }

  panel.style.inset = 'auto';
  if (position() === false) {
    panel.style.removeProperty('inset');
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
    if (hideOffscreen) panel.style.removeProperty('visibility');
  };
}
