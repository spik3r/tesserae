import { heading, invalid, list, text } from '../common/validation.js';
import { renderDiagram } from './diagram-view.js';
import { renderActualSizeView } from './actual-size-view.js';

const plot = { left: 64, top: 18, width: 540, height: 214 };
const graphemes = new Intl.Segmenter(undefined, {granularity: 'grapheme'});

function chartData(component, path) {
  const title = heading(component.title, `${path}.title`);
  const categories = list(component.categories, 60, `${path}.categories`).map((value, index) =>
    text(value, `${path}.categories[${index}]`));
  const series = list(component.series, 4, `${path}.series`).map((item, index) => {
    const at = `${path}.series[${index}]`;
    if (!item || typeof item !== 'object') invalid(TypeError, 'Expected a chart series', at);
    const label = heading(item.label, `${at}.label`);
    const values = list(item.values, 60, `${at}.values`);
    if (values.length !== categories.length || values.some(value => !Number.isFinite(value) || Math.abs(value) > 1e12)) {
      invalid(TypeError, 'Expected one finite, bounded number per category', `${at}.values`);
    }
    return {label, values};
  });
  if (!categories.length || !series.length) invalid(TypeError, 'Expected chart categories and series', path);
  return {title, categories, series};
}

function decimalParts(value) {
  const [mantissa, scientificExponent = '0'] = String(value).split('e');
  const [whole, fraction = ''] = mantissa.split('.');
  return {units: BigInt(whole + fraction), exponent: Number(scientificExponent) - fraction.length};
}

function chartScale(values, kind) {
  let dataMin = values[0];
  let dataMax = dataMin;
  for (const value of values) {
    if (value < dataMin) dataMin = value;
    if (value > dataMax) dataMax = value;
  }
  const includeZero = kind === 'bar' || dataMin === dataMax ||
    (dataMin >= 0n && dataMin * 2n <= dataMax) || (dataMax <= 0n && dataMax * 2n >= dataMin);
  const low = includeZero && dataMin > 0n ? 0n : dataMin;
  const high = includeZero && dataMax < 0n ? 0n : dataMax;
  if (low === high) return {min: low, max: high, ticks: [low]};

  const target = (high - low) / 5n;
  const unit = 10n ** BigInt(String(target).length - 1);
  const floor = (value, step) => (value < 0n ? value - step + 1n : value) / step;
  for (const factor of [1n, 2n, 5n, 10n, 20n, 50n]) {
    const step = unit * factor;
    const first = floor(low, step);
    const last = -floor(-high, step);
    const count = last - first;
    if (count <= 5n) {
      const ticks = Array.from({length: Number(count + 1n)}, (_, i) => (first + BigInt(i)) * step);
      return {min: ticks[0], max: ticks.at(-1), ticks};
    }
  }
  return {min: low, max: high, ticks: [low, high]};
}

function tickText(value, exponent) {
  if (value === 0n) return '0';
  const sign = value < 0n ? '-' : '';
  const digits = String(value < 0n ? -value : value);
  const position = digits.length + exponent;
  const significant = digits.replace(/0+$/, '');
  if (position <= -6) {
    const tail = significant.slice(1);
    return sign + significant[0] + (tail ? '.' + tail : '') + 'e' + (position - 1);
  }
  if (position <= 0) return sign + '0.' + '0'.repeat(-position) + significant;
  if (position >= significant.length) return sign + significant.padEnd(position, '0');
  return sign + significant.slice(0, position) + '.' + significant.slice(position);
}

function pointsFor(categories, series, kind) {
  // Use shared decimal units for ticks and plot offsets. Subtracting nearby
  // large floats before scaling can distort a uniform series.
  const parsed = series.map(item => item.values.map(decimalParts));
  const exponent = Math.min(-6, ...parsed.flat().map(part => part.exponent));
  const values = parsed.map(row => row.map(part => part.units * 10n ** BigInt(part.exponent - exponent)));
  const {min, max, ticks} = chartScale(values.flat(), kind);
  const labels = ticks.map(value => tickText(value, exponent));
  const left = Math.max(plot.left, 12 * Math.max(...labels.map(label => label.length)) + 8);
  const width = 640 + left - plot.left;
  const span = max - min;
  const scale = 1_000_000_000n;
  const y = value => plot.top + (span ? Number((max - value) * scale / span) / Number(scale) : 0.5) * plot.height;
  const step = plot.width / categories.length;
  const x = index => left + step * (index + 0.5);
  const zero = y(0n);
  const bar = Math.min(22, step * 0.72 / series.length);
  const guides = ticks.map((value, index) => `<line class="ts-view-gridline" x1="${left}" y1="${y(value)}" x2="${left + plot.width}" y2="${y(value)}"/><text x="${left - 8}" y="${y(value) + 4}" direction="ltr" text-anchor="end">${labels[index]}</text>`);
  if (min <= 0n && max >= 0n) guides.push(`<line class="ts-view-axis" x1="${left}" y1="${zero}" x2="${left + plot.width}" y2="${zero}"/>`);
  const shapes = values.map((row, index) => {
    const name = `ts-view-series-${index}`;
    if (kind === 'bar') {
      return row.map((value, category) => `<rect class="${name}" x="${x(category) + (index - series.length / 2) * bar}" y="${Math.min(y(value), zero)}" width="${bar}" height="${Math.abs(y(value) - zero)}"/>`).join('');
    }
    const pairs = row.map((value, category) => `${x(category)},${y(value)}`);
    return `<polyline class="${name}" points="${pairs.join(' ')}"/>` + pairs.map(pair => {
      const [cx, cy] = pair.split(',');
      return `<circle class="${name}" cx="${cx}" cy="${cy}" r="4"/>`;
    }).join('');
  });
  return {x, guides, shapes, width};
}

function categoryPartWidth(segment) {
  return segment === ' ' ? 6 : /^[a-z0-9]$/.test(segment) && !'mw'.includes(segment)
    ? 12 : Math.max(18, [...segment].length * 12);
}

function shortCategory(value, availableWidth) {
  const segments = Array.from(graphemes.segment(value), part => part.segment);
  let label = '';
  let used = 0;
  for (const [index, segment] of segments.entries()) {
    const more = index + 1 < segments.length;
    const estimatedWidth = categoryPartWidth(segment);
    if (used + estimatedWidth + (more ? 18 : 0) > availableWidth || (more && index === 9)) {
      return label + '…';
    }
    label += segment;
    used += estimatedWidth;
  }
  return label;
}

// A suffix is useful only when it fits and identifies exactly one authored
// category, including categories whose tick is skipped. Do not infer dates or
// interpret category text.
function suffixCategory(value, availableWidth) {
  const segments = Array.from(graphemes.segment(value), part => part.segment);
  let suffix = '';
  let used = 18; // leading ellipsis
  for (let index = segments.length - 1; index > 0 && index >= segments.length - 9; index--) {
    const part = segments[index];
    const size = categoryPartWidth(part);
    if (used + size > availableWidth) break;
    suffix = part + suffix;
    used += size;
  }
  return suffix;
}

// SVG text collapses whitespace. Compare the visible labels, not merely their
// raw string bytes. Full category values remain untouched in the data table.
function visibleCategory(value) {
  return value.replace(/\s+/gu, ' ').trim().normalize('NFC');
}

function chartCategories(categories, x, width) {
  const skip = Math.ceil(categories.length / 7);
  const spacing = plot.width / categories.length * skip;
  const ticks = [];
  for (let index = 0; index < categories.length; index += skip) {
    const center = x(index);
    const available = Math.min(spacing - 8, 2 * (center - 4), 2 * (width - center - 4));
    ticks.push({index, center, available, label: shortCategory(categories[index], available)});
  }
  const distinct = values => values.every(Boolean) && new Set(values).size === values.length;
  const keys = ticks.map(tick => visibleCategory(tick.label));
  if (distinct(keys)) return {ticks, mode: 'default'};

  const fullKeys = categories.map(visibleCategory);
  const alternatives = ticks.map((tick, i) => {
    const value = categories[tick.index];
    if (keys[i] && keys.filter(key => key === keys[i]).length === 1) return tick.label;
    if (!keys[i]) return null;
    if (value === tick.label) return tick.label;
    const suffix = suffixCategory(value, tick.available);
    const key = visibleCategory(suffix);
    if (key && fullKeys.filter(full => full.endsWith(key)).length === 1) return '…' + suffix;
    return null;
  });
  if (alternatives.every(label => label !== null) && distinct(alternatives.map(visibleCategory))) {
    return {ticks: ticks.map((tick, i) => ({...tick, label: alternatives[i], suffix: alternatives[i] !== tick.label})), mode: 'suffix'};
  }
  // An ordinal is a row position, not a reinterpreted category or tick index.
  return {ticks: ticks.map(tick => ({...tick, label: String(tick.index + 1)})), mode: 'position'};
}

function chart(component, path, escape, index, english) {
  const { title, categories, series } = chartData(component, path);
  const { x, guides, shapes, width } = pointsFor(categories, series, component.type);
  const axis = chartCategories(categories, x, width);
  const position = axis.mode === 'position';
  const labels = axis.ticks.map(tick => {
    // An ASCII suffix (including its new ellipsis) keeps the literal
    // left-to-right order in RTL pages; other category text keeps its bidi context.
    const literalLTR = position || (tick.suffix && /^[\x20-\x7e…]+$/u.test(tick.label));
    return `<text x="${tick.center}" y="254"${literalLTR ? ' direction="ltr"' : ''} text-anchor="middle">${escape(tick.label)}</text>`;
  }).join('');
  const lineSamples = component.type === 'line' && series.length > 1;
  const legend = series.map((item, index) => {
    const name = `ts-view-series-${index}`;
    // Match the plot's existing series stroke, including its dash pattern.
    const swatch = lineSamples
      ? `<svg class="ts-view-legend-sample" viewBox="0 0 44 12" aria-hidden="true" focusable="false"><polyline class="${name}" points="1.5,6 42.5,6"/></svg>`
      : `<span class="${name}" aria-hidden="true"></span>`;
    return `<li>${swatch}${escape(item.label)}</li>`;
  }).join('');
  const headers = series.map(item => `<th scope="col">${escape(item.label)}</th>`).join('');
  const rows = categories.map((value, index) => `<tr><th scope="row">${escape(value)}</th>${position ? `<td>${index + 1}</td>` : ''}${series.map(item => `<td>${item.values[index]}</td>`).join('')}</tr>`).join('');
  const captionSuffix = english ? ` <span${english}>values</span>` : ' values';
  const headingID = `ts-chart-title-${index}`;
  const plotID = `ts-chart-plot-${index}`;
  const kindID = `ts-chart-kind-${index}`;
  const valuesID = `ts-chart-values-${index}`;
  const svgLabel = english ? `aria-labelledby="${headingID} ${kindID}"` : `aria-label="${escape(title)} ${component.type} chart"`;
  const dataLabel = english ? `aria-labelledby="${headingID} ${valuesID}"` : `aria-label="${escape(title)} data"`;
  const headingAttrs = english ? ` id="${headingID}"` : '';
  const summaryAttrs = english ? ` id="${valuesID}"${english}` : '';
  const plotDescription = english ? `<span hidden id="${plotID}"${english}>plot</span><span hidden id="${kindID}"${english}>${component.type} chart</span>` : '';
  const noteID = `ts-chart-axis-note-${index}`;
  const note = position ? 'Axis numbers match the Position column in View values.'
    : axis.mode === 'suffix' ? 'To distinguish otherwise identical labels, some labels show category endings. View values lists full categories.' : '';
  const axisNote = note ? `<p id="${noteID}"${english}>${note}</p>` : '';
  const describedBy = note ? ` aria-describedby="${noteID}"` : '';
  const svg = `<svg class="ts-view-plot" viewBox="0 0 ${width} 266" role="img" ${svgLabel}${describedBy}>${guides.join('')}${labels}${shapes.join('')}</svg>`;
  const plotView = renderActualSizeView({kind: 'chart', title, width, svg, index, english,
    regionLabel: `${title} plot`, labelledBy: english ? `${headingID} ${plotID}` : undefined});
  return `<section class="ts-card ts-view-chart"><h2${headingAttrs}>${escape(title)}</h2>${plotDescription}${plotView}${axisNote}<ul class="ts-view-legend">${legend}</ul><details><summary${summaryAttrs}>View values</summary><div class="ts-table-scroll" role="region" tabindex="0" ${dataLabel}><table><caption>${escape(title)}${captionSuffix}</caption><thead><tr><th scope="col"${english}>Category</th>${position ? `<th scope="col"${english}>Position</th>` : ''}${headers}</tr></thead><tbody>${rows}</tbody></table></div></details></section>`;
}

function displayStat(component, path, escape) {
  const title = heading(component.title, `${path}.title`);
  const value = text(component.display, `${path}.display`);
  const note = component.description === undefined ? '' : text(component.description, `${path}.description`);
  return `<section class="ts-card ts-metric"><h2>${escape(title)}</h2><p class="ts-value">${escape(value)}</p>${note ? `<p>${escape(note)}</p>` : ''}</section>`;
}

export const viewRenderers = {
  bar: chart,
  line: chart,
  'display-stat': displayStat,
  diagram: renderDiagram,
};
