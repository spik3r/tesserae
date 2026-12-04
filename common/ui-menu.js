export function focusMenuItem(menu, item) {
  item.focus({preventScroll: true});
  const top = menu.getBoundingClientRect().top + menu.clientTop;
  const bottom = top + menu.clientHeight;
  const rect = item.getBoundingClientRect();
  // Reveal the focused item inside the menu without scrolling the page.
  if (rect.top < top) menu.scrollTop += rect.top - top;
  else if (rect.bottom > bottom) menu.scrollTop += rect.bottom - bottom;
}

export function mountFloatingMenu(menu, trigger, dismiss) {
  if (typeof menu.showPopover !== 'function') return;
  const view = trigger.ownerDocument.defaultView;
  function position() {
    const anchor = trigger.getBoundingClientRect();
    const panel = menu.getBoundingClientRect();
    const margin = 6;
    const preferredX = view.getComputedStyle(trigger).direction === 'rtl' ? anchor.right - panel.width : anchor.left;
    const preferredY = anchor.bottom + margin + panel.height <= view.innerHeight ? anchor.bottom + margin : anchor.top - margin - panel.height;
    menu.style.left = `${Math.max(margin, Math.min(preferredX, view.innerWidth - panel.width - margin))}px`;
    menu.style.top = `${Math.max(margin, Math.min(preferredY, view.innerHeight - panel.height - margin))}px`;
  }
  menu.showPopover({source: trigger});
  position();
  let mounted = true;
  // Edge contact can count as intersecting even when none of the trigger is visible.
  const observer = typeof view.IntersectionObserver === 'function'
    ? new view.IntersectionObserver(entries => {
      if (!mounted) return;
      const {width, height} = entries.at(-1).intersectionRect;
      if (width > 0 && height > 0) return;
      if (menu.contains(trigger.ownerDocument.activeElement)) trigger.focus({preventScroll: true});
      dismiss();
    }, {threshold: [0, Number.EPSILON]})
    : undefined;
  observer?.observe(trigger);
  view.addEventListener('resize', position);
  view.addEventListener('scroll', position, true);
  return () => {
    mounted = false;
    observer?.disconnect();
    view.removeEventListener('resize', position);
    view.removeEventListener('scroll', position, true);
    if (menu.matches(':popover-open')) menu.hidePopover();
  };
}
