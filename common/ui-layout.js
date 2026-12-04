import { densities, directions, modes, themes } from './options.js';
import { choice, heading, invalid, language } from './validation.js';

const linkSchemes = /^(?:https?|mailto|tel):$/i;

export function shellAttributes({theme, mode, density, lang, dir}) {
  return {
    'data-theme': theme === undefined ? undefined : choice(theme, themes, '$.theme'),
    'data-mode': mode === undefined ? undefined : choice(mode, modes, '$.mode'),
    'data-density': density === undefined ? undefined : choice(density, densities, '$.density'),
    lang: lang === undefined ? undefined : language(lang, '$.lang'),
    dir: dir === undefined ? undefined : choice(dir, directions, '$.dir'),
  };
}

export function layoutHref(value) {
  if (typeof value !== 'string' || !value.trim() || /[\u0000-\u001f\u007f]/u.test(value)) {
    invalid(TypeError, 'Expected a link destination', '$.href');
  }
  const scheme = /^[a-z][a-z\d+.-]*:/i.exec(value.trim());
  if (scheme && !linkSchemes.test(scheme[0])) invalid(TypeError, 'Unsupported link scheme', '$.href');
  return value;
}

export function navigationKeys(items, identify) {
  const occurrences = new Map();
  return items.map(item => {
    const identity = identify(item);
    const occurrence = occurrences.get(identity) ?? 0;
    occurrences.set(identity, occurrence + 1);
    return {key: `${occurrence}:${identity}`, identity, item};
  });
}

export function currentLink(value) {
  if (value === true) return 'page';
  if (value === undefined || value === false) return undefined;
  return choice(value, ['page', 'location'], '$.current');
}

export function hasSlot(content) {
  return content != null && typeof content !== 'boolean';
}

export function splitResize(resize) {
  if (resize === undefined) return undefined;
  if (!resize || typeof resize.onChange !== 'function') invalid(TypeError, 'Expected a resize callback', '$.resize.onChange');
  const {min = 20, max = 80, value, onChange} = resize;
  const label = heading(resize.label, '$.resize.label');
  if (!Number.isInteger(min) || min < 1 || min >= 99) invalid(TypeError, 'Expected an integer from 1 to 98', '$.resize.min');
  if (!Number.isInteger(max) || max <= min || max > 99) invalid(TypeError, 'Expected an integer above min and at most 99', '$.resize.max');
  if (!Number.isInteger(value) || value < min || value > max) invalid(TypeError, 'Expected an integer within the resize range', '$.resize.value');
  return {label, min, max, value, onChange};
}
