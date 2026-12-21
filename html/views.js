import { heading, invalid, list, text } from '../common/validation.js';
import { renderDiagram } from './diagram-view.js';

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

function chartScale(values, kind) {
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  const includeZero = kind === 'bar' || dataMin === dataMax ||
    (dataMin >= 0 && dataMin * 2 <= dataMax) || (dataMax <= 0 && dataMax * 2 >= dataMin);
  const low = includeZero ? Math.min(0, dataMin) : dataMin;
  const high = includeZero ? Math.max(0, dataMax) : dataMax;
  const desiredStep = (high - low) / 5;
  const unit = 10 ** Math.floor(Math.log10(desiredStep));
  // At this limit, the smallest representable step can underflow.
  if (!unit) return {min: low, max: high, ticks: [...new Set([high, low])]};
  // Choose the smallest conventional step with room for at most five intervals.
  for (const factor of [1, 2, 5, 10, 20, 50]) {
    const step = unit * factor;
    const first = Math.floor(low / step);
    const last = Math.ceil(high / step);
    const count = last - first;
    if (count > 0 && count <= 5) {
      const ticks = [...new Set(Array.from({length: count + 1}, (_, i) => (first + i) * step))];
      if (ticks.length > 1) {
        return {min: Math.min(low, ticks[0]), max: Math.max(high, ticks.at(-1)), ticks, step};
      }
    }
  }
  return {min: low, max: high, ticks: [low, high]};
}

function tickLabels(ticks, step) {
  const decimals = step === undefined ? Infinity : Math.max(0, -Math.floor(Math.log10(step)));
  // Use the tick spacing to suppress decimal arithmetic noise. The shortest
  // round-tripping representation covers very small or irregular scales.
  if (decimals <= 20) {
    const labels = ticks.map(value => String(Number(value.toFixed(decimals))));
    if (new Set(labels).size === ticks.length) return labels;
  }
  return ticks.map(String);
}

function pointsFor(categories, series, kind) {
  const {min, max, ticks, step: tickStep} = chartScale(series.flatMap(item => item.values), kind);
  const labels = tickLabels(ticks, tickStep);
  const left = Math.max(plot.left, 12 * Math.max(...labels.map(label => label.length)) + 8);
  const width = 640 + left - plot.left;
  const span = max - min;
  const y = value => plot.top + (span ? (max - value) / span : 0.5) * plot.height;
  const step = plot.width / categories.length;
  const x = index => left + step * (index + 0.5);
  const zero = y(0);
  const bar = Math.min(22, step * 0.72 / series.length);
  const guides = ticks.map((value, index) => `<line class="ts-view-gridline" x1="${left}" y1="${y(value)}" x2="${left + plot.width}" y2="${y(value)}"/><text x="${left - 8}" y="${y(value) + 4}" text-anchor="end">${labels[index]}</text>`);
  if (min <= 0 && max >= 0) guides.push(`<line class="ts-view-axis" x1="${left}" y1="${zero}" x2="${left + plot.width}" y2="${zero}"/>`);
  const shapes = series.map(({values}, index) => {
    const name = `ts-view-series-${index}`;
    if (kind === 'bar') {
      return values.map((value, category) => `<rect class="${name}" x="${x(category) + (index - series.length / 2) * bar}" y="${Math.min(y(value), zero)}" width="${bar}" height="${Math.abs(y(value) - zero)}"/>`).join('');
    }
    const pairs = values.map((value, category) => `${x(category)},${y(value)}`);
    return `<polyline class="${name}" points="${pairs.join(' ')}"/>` + pairs.map(pair => {
      const [cx, cy] = pair.split(',');
      return `<circle class="${name}" cx="${cx}" cy="${cy}" r="4"/>`;
    }).join('');
  });
  return {x, guides, shapes, width};
}

function shortCategory(value) {
  const segments = Array.from(graphemes.segment(value), part => part.segment);
  return segments.length > 10 ? segments.slice(0, 9).join('') + '…' : value;
}

function chart(component, path, escape, _index, english) {
  const { title, categories, series } = chartData(component, path);
  const { x, guides, shapes, width } = pointsFor(categories, series, component.type);
  const skip = Math.ceil(categories.length / 7);
  const labels = categories.map((value, index) => index % skip === 0
    ? `<text x="${x(index)}" y="254" text-anchor="middle">${escape(shortCategory(value))}</text>` : '').join('');
  const legend = series.map((item, index) => `<li><span class="ts-view-series-${index}" aria-hidden="true"></span>${escape(item.label)}</li>`).join('');
  const headers = series.map(item => `<th scope="col">${escape(item.label)}</th>`).join('');
  const rows = categories.map((value, index) => `<tr><th scope="row">${escape(value)}</th>${series.map(item => `<td>${item.values[index]}</td>`).join('')}</tr>`).join('');
  const captionSuffix = english ? ` <span${english}>values</span>` : ' values';
  const name = suffix => escape(english ? title : title + suffix);
  return `<section class="ts-card ts-view-chart"><h2>${escape(title)}</h2><div class="ts-view-scroll" role="region" tabindex="0" aria-label="${name(' plot')}"><svg class="ts-view-plot" viewBox="0 0 ${width} 266" role="img" aria-label="${name(` ${component.type} chart`)}">${guides.join('')}${labels}${shapes.join('')}</svg></div><ul class="ts-view-legend">${legend}</ul><details><summary${english}>View values</summary><div class="ts-table-scroll" role="region" tabindex="0" aria-label="${name(' data')}"><table><caption>${escape(title)}${captionSuffix}</caption><thead><tr><th scope="col"${english}>Category</th>${headers}</tr></thead><tbody>${rows}</tbody></table></div></details></section>`;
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
