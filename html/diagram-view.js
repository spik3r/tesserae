import { heading, invalid, list, text } from '../common/validation.js';
import { escape } from './escape.js';

const tagNames = new Set(['g', 'rect', 'line', 'circle', 'ellipse', 'path', 'polygon', 'polyline', 'text', 'tspan', 'defs', 'marker', 'title', 'desc']);
const numericNames = new Set(['x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'refX', 'refY', 'markerWidth', 'markerHeight', 'stroke-width']);
const styleNames = new Set(['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linejoin', 'stroke-linecap',
  'font-size', 'font-weight', 'font-family', 'text-anchor', 'marker-end']);
const identifier = /^[A-Za-z][\w-]{0,63}$/;
const number = /^-?(?:\d+(?:\.\d+)?|\.\d+)$/;
const vectorNumbers = /^[0-9.,+\- \t\r\n]+$/;
const classSelector = /^(?:\.[A-Za-z][\w-]{0,63}){1,4}$/;

function fail(path, message) {
  invalid(TypeError, message, path);
}

function record(value, path) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(path, 'Expected an object');
  return value;
}

function geometry(value, path, {length, pairs = false} = {}) {
  if (typeof value !== 'string' || value.length > 16000 || !vectorNumbers.test(value) || /,\s*,/.test(value)) fail(path, 'Invalid diagram geometry');
  const parts = value.trim().split(/[\s,]+/);
  if ((length && parts.length !== length) || (pairs && parts.length % 2 !== 0) || parts.some(part => !number.test(part) || Math.abs(Number(part)) > 1e6)) {
    fail(path, 'Invalid diagram geometry');
  }
  return value;
}

function valueFor(name, value, prefix, path, markerReferences) {
  if (typeof value !== 'string' || value.length > 16000) fail(path, 'Expected a bounded diagram attribute');
  if (numericNames.has(name) && number.test(value) && Math.abs(Number(value)) <= 1e6) return value;
  if (name === 'class' && value.trim().split(/\s+/).every(part => identifier.test(part))) return value;
  if (name === 'id' && identifier.test(value)) return prefix + value;
  if (name === 'viewBox') return geometry(value, path, {length: 4});
  if (name === 'points') return geometry(value, path, {pairs: true});
  if (name === 'stroke-dasharray') return geometry(value, path);
  if (name === 'd' && /^[MmZzLlHhVvCcSsQqTtAa0-9.,+\-\s]+$/.test(value)) return value;
  if ((name === 'fill' || name === 'stroke') && /^(?:none|#[0-9a-f]{3}|#[0-9a-f]{6})$/i.test(value)) return value;
  if (name === 'font-size' && /^\d{1,3}(?:\.\d{1,3})?(?:px)?$/.test(value)) return value;
  if (name === 'font-family' && value === 'system-ui,sans-serif') return value;
  if (name === 'font-weight' && /^(?:bold|normal|[1-9]00)$/.test(value)) return value;
  if (name === 'text-anchor' && /^(?:start|middle|end)$/.test(value)) return value;
  if (name === 'stroke-linecap' && /^(?:round|butt|square)$/.test(value)) return value;
  if (name === 'stroke-linejoin' && /^(?:round|bevel|miter)$/.test(value)) return value;
  if (name === 'orient' && /^(?:auto|auto-start-reverse)$/.test(value)) return value;
  if (name === 'markerUnits' && /^(?:userSpaceOnUse|strokeWidth)$/.test(value)) return value;
  if (name === 'marker-end' || name === 'marker-start') {
    const reference = /^url\(#([A-Za-z][\w-]{0,63})\)$/.exec(value);
    if (reference) {
      const target = prefix + reference[1];
      markerReferences.add(target);
      return `url(#${target})`;
    }
  }
  fail(path, 'Unsupported diagram attribute or value');
}

export function diagramDrawing(component, path = '$.components[0]', index = 0) {
  const title = heading(component.title, `${path}.title`);
  const scene = record(component.scene, `${path}.scene`);
  const bounds = geometry(scene.viewBox, `${path}.scene.viewBox`, {length: 4});
  const [, , width, height] = bounds.trim().split(/[\s,]+/).map(Number);
  if (width < 1 || height < 1) fail(path, 'Expected a nonempty diagram viewport');
  const scope = `ts-vector-${index}`;
  const prefix = `${scope}-`;
  const ids = new Map();
  const markerReferences = new Set();
  const fontSize = scene.fontSize === undefined ? '' : ` font-size="${valueFor('font-size', scene.fontSize, prefix, path, markerReferences)}"`;
  const rules = list(scene.styles, 120, `${path}.scene.styles`).map(rule => {
    record(rule, path);
    if (typeof rule.selector !== 'string' || rule.selector.length > 512) fail(path, 'Invalid diagram style selector');
    const selectors = rule.selector.split(',').map(value => value.trim());
    if (!selectors.every(value => value === 'text' || classSelector.test(value))) fail(path, 'Invalid diagram style selector');
    const properties = Object.entries(record(rule.style, path)).map(([name, value]) => {
      if (!styleNames.has(name)) fail(path, 'Unsupported diagram style');
      return `${name}:${valueFor(name, value, prefix, path, markerReferences)}`;
    });
    return `${selectors.map(selector => `.${scope} ${selector}`).join(',')}{${properties.join(';')}}`;
  }).join('');
  let count = 0;
  function drawing(value, depth) {
    const node = record(value, path);
    if (++count > 4096 || depth > 16 || !tagNames.has(node.tag)) fail(path, 'Unsupported or oversized diagram drawing');
    const attrs = Object.entries(record(node.attrs ?? {}, path)).map(([name, attr]) => {
      const normalized = valueFor(name, attr, prefix, path, markerReferences);
      if (node.tag === 'marker') {
        // Zero disables the marker; negative origins and reference coordinates are valid.
        const extents = name === 'viewBox' ? normalized.trim().split(/[\s,]+/).slice(2)
          : name === 'markerWidth' || name === 'markerHeight' ? [normalized] : [];
        // Inspect the validated decimal spelling so rounding cannot hide a negative extent.
        if (extents.some(extent => extent.startsWith('-') && /[1-9]/.test(extent))) {
          fail(path, 'Expected nonnegative diagram marker dimensions');
        }
      }
      if (name === 'id') {
        if (ids.has(normalized)) fail(path, 'Duplicate diagram ID');
        ids.set(normalized, node.tag);
      }
      return ` ${name}="${escape(normalized)}"`;
    }).join('');
    const label = node.text === undefined ? '' : escape(text(node.text, path));
    const children = list(node.children ?? [], 4096, path).map(child => drawing(child, depth + 1)).join('');
    return `<${node.tag}${attrs}>${label}${children}</${node.tag}>`;
  }
  const elements = list(scene.elements, 4096, `${path}.scene.elements`).map(node => drawing(node, 0)).join('');
  for (const target of markerReferences) {
    if (ids.get(target) !== 'marker') fail(path, 'Expected a local diagram marker target');
  }
  const description = escape(text(scene.alt, `${path}.scene.alt`));
  const svg = `<svg class="ts-view-diagram ${scope}" xmlns="http://www.w3.org/2000/svg" viewBox="${bounds}" width="${width}" height="${height}" font-family="Arial, Helvetica, sans-serif"${fontSize} role="img" aria-label="${escape(title)}"><title>${escape(title)}</title><desc>${description}</desc><style>${rules}</style>${elements}</svg>`;
  return {svg, title, width};
}

export function renderDiagram(component, path, _escape, index, english = '') {
  const {svg, title, width} = diagramDrawing(component, path, index);
  const control = `ts-diagram-size-${index}`;
  const label = `${control}-label`;
  const name = `${control}-title`;
  const viewport = `${control}-viewport`;
  // Native checkbox state controls presentation only; the scene remains a
  // single inert SVG with its original geometry and local marker identities.
  return `<section class="ts-card ts-wide"><input type="checkbox" class="ts-view-diagram-size" id="${control}" aria-labelledby="${label} ${name}" aria-controls="${viewport}"><label class="ts-view-diagram-size-label" id="${label}" for="${control}"${english}>Show actual size (scroll to inspect)</label><span hidden id="${name}">${escape(title)}</span><div id="${viewport}" class="ts-view-scroll" style="--ts-diagram-width:${width}px" role="region" tabindex="0" aria-label="${escape(title)} diagram">${svg}</div></section>`;
}
