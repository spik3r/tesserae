export const chartSize = {width: 600, height: 180};

export function formatChartValue(value, format = String) {
  return Number.isFinite(value) ? format(value) : '—';
}

function fraction(value, min, max) {
  if (min === max) return 0.5;
  const range = max - min;
  return Number.isFinite(range)
    ? (value - min) / range
    : (value / 2 - min / 2) / (max / 2 - min / 2);
}

export function gaugeReading(value, min, max, thresholds = [], color) {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || min >= max) return null;
  const bounded = Math.min(max, Math.max(min, value));
  let matched;
  for (const threshold of thresholds) {
    const {from} = threshold;
    if (Number.isFinite(from) && from <= value && (!matched || from >= matched.from)) {
      matched = threshold;
    }
  }
  return {
    value: bounded,
    percent: fraction(bounded, min, max) * 100,
    tone: matched?.tone ?? 'accent',
    color: matched ? matched.color : color,
  };
}

export function barGeometry(items) {
  let min = 0;
  let max = 0;
  for (const {value} of items) {
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  const zero = fraction(0, min, max) * 100;
  return items.map(item => {
    const end = Number.isFinite(item.value) ? fraction(item.value, min, max) * 100 : zero;
    return {...item, zero, start: Math.min(end, zero), width: Math.abs(end - zero)};
  });
}

export function pieGeometry(items) {
  let max = 0;
  for (const {value} of items) {
    if (Number.isFinite(value)) max = Math.max(max, value);
  }
  if (max === 0) return [];
  const weight = value => Number.isFinite(value) && value > 0 ? value / max : 0;
  const total = items.reduce((sum, {value}) => sum + weight(value), 0);
  let offset = 0;
  return items.map((item, index) => {
    if (!Number.isFinite(item.value) || item.value < 0) return null;
    const length = weight(item.value) / total * 100;
    const segment = {...item, offset, length, color: index % 6};
    offset += length;
    return segment;
  }).filter(Boolean);
}

export function selectChartPeriod(periods, id) {
  return periods.find(period => period.id === id) ?? periods[0];
}

export function timelineGeometry(points, variant = 'line') {
  let min = Infinity;
  let max = -Infinity;
  let hasPrevious = false;
  for (const {current, previous} of points) {
    hasPrevious ||= Number.isFinite(previous);
    for (const value of [current, previous]) {
      if (!Number.isFinite(value)) continue;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }
  if (min === Infinity) return null;

  const area = variant === 'area';
  if (area) {
    min = Math.min(0, min);
    max = Math.max(0, max);
  }
  const yFor = value => (1 - fraction(value, min, max)) * chartSize.height;

  function series(key, fill = false) {
    let path = '';
    let areaPath = '';
    let segment = '';
    let startX;
    const baseline = fill ? yFor(0).toFixed(2) : '';
    const dots = [];
    for (let index = 0; index < points.length; index++) {
      const value = points[index][key];
      if (!Number.isFinite(value)) continue;

      const begins = !Number.isFinite(points[index - 1]?.[key]);
      const ends = !Number.isFinite(points[index + 1]?.[key]);
      const x = points.length === 1 ? chartSize.width / 2 : index / (points.length - 1) * chartSize.width;
      const y = yFor(value);
      const plotX = x.toFixed(2);
      const command = `${begins ? 'M' : 'L'}${plotX},${y.toFixed(2)} `;
      path += command;

      if (begins && ends) {
        dots.push({x, y});
      } else if (fill) {
        if (begins) startX = plotX;
        segment += command;
        if (ends) {
          areaPath += `${segment}V${baseline} H${startX} Z `;
          segment = '';
        }
      }
    }
    return {path: path.trim(), dots, areaPath: areaPath.trim()};
  }

  const labelIndexes = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])];
  const labels = labelIndexes.map(index => ({
    label: points[index].label,
    percent: points.length === 1 ? 50 : index / (points.length - 1) * 100,
  }));
  return {
    current: series('current', area),
    previous: series('previous'),
    hasPrevious,
    ticks: timelineTicks(min, max),
    labels: labels.map((label, index) => {
      const {percent} = label;
      const left = percent - (labels[index - 1]?.percent ?? 0);
      const right = (labels[index + 1]?.percent ?? 100) - percent;
      // Edge labels use one half-gap; centered labels use the tighter half on both sides.
      const maxPercent = percent === 0 ? right / 2 : percent === 100 ? left / 2 : Math.min(left, right);
      return {...label, maxPercent: labels.length === 1 ? 100 : maxPercent};
    }),
  };
}

function timelineTicks(min, max) {
  // An adjacent-float range may have no representable interior midpoint.
  // Keep its endpoints rather than repeating one of them at the center.
  const ticks = min === max ? [{value: min, percent: 50}] : [{value: max, percent: 0}];
  if (min !== max) {
    const range = max - min;
    const middle = Number.isFinite(range) ? min + range / 2 : min / 2 + max / 2;
    if (middle > min && middle < max) {
      ticks.push({value: middle, percent: (1 - fraction(middle, min, max)) * 100});
    }
    ticks.push({value: min, percent: 100});
  }

  // Keep the usual compact labels, but use enough precision to distinguish
  // every tick. IEEE-754 doubles need at most 17 significant decimal digits.
  for (let precision = 4; precision <= 17; precision++) {
    const labels = ticks.map(({value}) => formatAxisValue(value, precision));
    if (new Set(labels).size === ticks.length) {
      return ticks.map((tick, index) => ({...tick, label: labels[index]}));
    }
  }
  return ticks.map(tick => ({...tick, label: String(tick.value)}));
}

export function formatAxisValue(value, precision = 4) {
  const rounded = Number(value.toPrecision(precision));
  return String(Number.isFinite(rounded) ? rounded : value);
}
