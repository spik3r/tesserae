export function mountFloatingMenu(menu, trigger) {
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
  view.addEventListener('resize', position);
  view.addEventListener('scroll', position, true);
  return () => {
    view.removeEventListener('resize', position);
    view.removeEventListener('scroll', position, true);
    if (menu.matches(':popover-open')) menu.hidePopover();
  };
}
