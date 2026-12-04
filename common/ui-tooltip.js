export function mountTooltipPlacement(panel, trigger) {
  const document = trigger.ownerDocument;
  const view = document.defaultView;
  const margin = 6;
  panel.style.inset = 'auto';

  function position() {
    const parent = panel.offsetParent;
    if (!parent) return;
    const {clientWidth: width, clientHeight: height} = document.documentElement;
    const anchor = trigger.getBoundingClientRect();
    const offscreen = anchor.right <= 0 || anchor.left >= width || anchor.bottom <= 0 || anchor.top >= height;
    panel.style.visibility = offscreen ? 'hidden' : '';
    if (offscreen) return;
    panel.style.setProperty('--ts-tooltip-width', `${Math.max(0, width - 2 * margin)}px`);
    panel.style.setProperty('--ts-tooltip-height', `${Math.max(0, height - 2 * margin)}px`);
    const origin = parent.getBoundingClientRect();
    const rect = panel.getBoundingClientRect();
    const rtl = view.getComputedStyle(trigger).direction === 'rtl';
    const x = rtl ? anchor.right - rect.width : anchor.left;
    const below = height - margin - anchor.bottom;
    const above = anchor.top - margin;
    const y = rect.height > below && above > below ? anchor.top - rect.height : anchor.bottom;
    // Actual insets keep the tooltip out of the document's overflow area.
    const left = Math.max(margin, Math.min(x, width - margin - rect.width));
    const top = Math.max(margin, Math.min(y, height - margin - rect.height));
    panel.style.left = `${left - origin.left - parent.clientLeft + parent.scrollLeft}px`;
    panel.style.top = `${top - origin.top - parent.clientTop + parent.scrollTop}px`;
  }

  position();
  view.addEventListener('resize', position);
  view.addEventListener('scroll', position, true);
  const observer = typeof view.ResizeObserver === 'function' ? new view.ResizeObserver(position) : undefined;
  observer?.observe(panel);
  observer?.observe(trigger);
  return () => {
    observer?.disconnect();
    view.removeEventListener('resize', position);
    view.removeEventListener('scroll', position, true);
    for (const property of ['inset', 'left', 'top', 'visibility', '--ts-tooltip-width', '--ts-tooltip-height']) {
      panel.style.removeProperty(property);
    }
  };
}
