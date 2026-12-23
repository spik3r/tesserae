import { escape } from './escape.js';

// Internal visual-view presentation. Callers supply a validated or computed
// intrinsic SVG width and escaped SVG markup from their own scene renderer.
export function renderActualSizeView({kind, title, width, svg, index, english = '', regionLabel, labelledBy}) {
  const control = `ts-${kind}-size-${index}`;
  const label = `${control}-label`;
  const name = `${control}-title`;
  const viewport = `${control}-viewport`;
  const region = labelledBy === undefined
    ? `aria-label="${escape(regionLabel)}"`
    : `aria-labelledby="${escape(labelledBy)}"`;
  // Native checkbox state controls presentation only: the view retains one
  // inert SVG with its original geometry, labels and local identities.
  return `<input type="checkbox" class="ts-view-${kind}-size" id="${control}" aria-labelledby="${label} ${name}" aria-controls="${viewport}"><label class="ts-view-${kind}-size-label" id="${label}" for="${control}"${english}>Show actual size (scroll to inspect)</label><span hidden id="${name}">${escape(title)}</span><div id="${viewport}" class="ts-view-scroll" style="--ts-view-width:${width}px" role="region" tabindex="0" ${region}>${svg}</div>`;
}
