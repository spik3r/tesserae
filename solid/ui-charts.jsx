import { createMemo, createSignal, For, Show } from 'solid-js';
import { navigationKeys as keysByOccurrence } from '../common/ui-layout.js';
import {
  barGeometry, chartSize, formatChartValue, gaugeReading,
  pieGeometry, selectChartPeriod, timelineGeometry,
} from '../common/ui-charts.js';

function Chart(props) {
  return <figure class={`ts-chart ts-chart-${props.kind}`}>
    <figcaption>{props.label}</figcaption>{props.children}
  </figure>;
}

function Empty(props) {
  return <p class="ts-chart-empty">{props.label}</p>;
}

export function Gauge(props) {
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const reading = createMemo(() => gaugeReading(props.value, min(), max(), props.thresholds, props.color));
  const display = () => formatChartValue(props.value, props.formatValue);
  const arc = 'M 10 64 A 54 54 0 0 1 118 64';
  return <Chart kind="gauge" label={props.label}>
    <Show when={reading()} fallback={<Empty label={props.emptyLabel ?? 'No reading'} />}>{active => <>
      <div class="ts-gauge-dial" data-tone={active().tone}>
        <svg viewBox="0 0 128 72" aria-hidden="true">
          <path class="ts-gauge-track" d={arc} />
          <Show when={active().percent > 0}>
            <path class="ts-gauge-reading" d={arc} pathLength="100" color={active().color}
              stroke-dasharray={`${active().percent} 100`} />
          </Show>
        </svg>
        <strong aria-hidden="true">{display()}</strong>
        <meter class="ts-chart-visually-hidden" min={min()} max={max()} value={active().value}
          aria-label={props.label} aria-valuetext={display()} />
      </div>
      <div class="ts-gauge-range" aria-hidden="true">
        <span>{formatChartValue(min(), props.formatValue)}</span><span>{formatChartValue(max(), props.formatValue)}</span>
      </div>
    </>}</Show>
  </Chart>;
}

export function BarChart(props) {
  const bars = createMemo(() => barGeometry(props.items));
  return <Chart kind="bar" label={props.label}>
    <Show when={bars().some(item => Number.isFinite(item.value))} fallback={<Empty label={props.emptyLabel ?? 'No values'} />}>
      <ul class="ts-bar-list">
        <For each={bars()}>{item => <li>
          <span>{item.label}</span>
          <span class="ts-bar-track" aria-hidden="true" style={{'--ts-bar-zero': `${item.zero}%`}}>
            <span class="ts-bar-fill" data-negative={item.value < 0}
              style={{'inset-inline-start': `${item.start}%`, 'inline-size': `${item.width}%`}} />
          </span>
          <strong>{formatChartValue(item.value, props.formatValue)}</strong>
        </li>}</For>
      </ul>
    </Show>
  </Chart>;
}

export function PieChart(props) {
  const segments = createMemo(() => pieGeometry(props.items));
  return <Chart kind="pie" label={props.label}>
    <Show when={segments().length} fallback={<Empty label={props.emptyLabel ?? 'No positive values'} />}>
      <div class="ts-pie-body">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle class="ts-pie-track" cx="60" cy="60" r="48" />
          <For each={segments()}>{segment => <Show when={segment.length > 0}>
            <circle class="ts-pie-slice" data-color={segment.color} cx="60" cy="60" r="48" pathLength="100"
              stroke-dasharray={`${segment.length} 100`} stroke-dashoffset={-segment.offset} />
          </Show>}</For>
        </svg>
        <ul class="ts-pie-legend">
          <For each={segments()}>{item => <li data-color={item.color}>
            <span class="ts-pie-swatch" aria-hidden="true" />
            <span>{item.label}</span><strong>{formatChartValue(item.value, props.formatValue)}</strong>
          </li>}</For>
        </ul>
      </div>
    </Show>
  </Chart>;
}

function TimelineSeries(props) {
  return <g class={`ts-timeline-${props.name}`}>
    <path d={props.series.path} vector-effect="non-scaling-stroke" />
    <For each={props.series.dots}>{({x, y}) =>
      <path d={`M${x},${y}h0`} stroke-linecap="round" vector-effect="non-scaling-stroke" />
    }</For>
  </g>;
}

function TimelinePlot(props) {
  return <div class="ts-timeline-grid" aria-hidden="true">
    <div class="ts-timeline-ticks">
      <For each={props.graph.ticks}>{tick => <span style={{'inset-block-start': `${tick.percent}%`}}>
        {props.formatValue == null ? tick.label : formatChartValue(tick.value, props.formatValue)}
      </span>}</For>
    </div>
    <div class="ts-timeline-plot">
      <For each={props.graph.ticks}>{tick =>
        <div class="ts-timeline-gridline" style={{'inset-block-start': `${tick.percent}%`}} />
      }</For>
      <svg viewBox={`0 0 ${chartSize.width} ${chartSize.height}`} preserveAspectRatio="none">
        <Show when={props.graph.current.areaPath}>
          <path class="ts-timeline-fill" d={props.graph.current.areaPath} />
        </Show>
        <TimelineSeries series={props.graph.current} name="current" />
        <Show when={props.graph.hasPrevious}>
          <TimelineSeries series={props.graph.previous} name="previous" />
        </Show>
      </svg>
    </div>
    <div class="ts-timeline-buckets" dir="ltr">
      <For each={props.graph.labels}>{bucket =>
        <span style={{'inset-inline-start': `${bucket.percent}%`, '--ts-timeline-bucket-width': `${bucket.maxPercent}%`}}
          data-edge={bucket.percent === 0 ? 'start' : bucket.percent === 100 ? 'end' : undefined}>{bucket.label}</span>
      }</For>
    </div>
  </div>;
}

export function TimelineChart(props) {
  const [localValue, setLocalValue] = createSignal(props.defaultValue);
  const periodsByKey = createMemo(() => new Map(keysByOccurrence(props.periods, option => option.id)
    .map(({key, item}) => [key, item])));
  const period = createMemo(() => selectChartPeriod(props.periods, props.value ?? localValue()));
  const graph = createMemo(() => timelineGeometry(period()?.points ?? [], props.variant));
  const currentLabel = () => props.currentLabel ?? 'Current period';
  const previousLabel = () => props.previousLabel ?? 'Previous period';

  function select(id) {
    if (period().id === id) return;
    if (props.value === undefined) setLocalValue(id);
    props.onValueChange?.(id);
  }

  return <Chart kind="timeline" label={props.label}>
    <Show when={props.periods.length > 1}>
      <div class="ts-timeline-periods" role="group" aria-label={props.periodLabel ?? 'Time period'}>
        <For each={[...periodsByKey().keys()]}>{key => {
          // Keep the last period readable until the list disposes a removed button.
          const option = createMemo(previous => periodsByKey().get(key) ?? previous);
          return <button class="ts-button" type="button" aria-pressed={period()?.id === option().id}
            onClick={() => select(option().id)}>{option().label}</button>;
        }}</For>
      </div>
    </Show>
    <Show when={period()}>{active => <p class="ts-timeline-print-period">{active().label}</p>}</Show>
    <Show when={graph()} fallback={<Empty label={props.emptyLabel ?? 'No readings'} />}>{active =>
      <div class="ts-timeline-content" data-variant={props.variant ?? 'line'}>
        <ul class="ts-timeline-legend">
          <li class="ts-timeline-current">{currentLabel()}</li>
          <Show when={active().hasPrevious}><li class="ts-timeline-previous">{previousLabel()}</li></Show>
        </ul>
        <TimelinePlot graph={active()} formatValue={props.formatValue} />
        <details class="ts-timeline-table">
          <summary>{props.tableLabel ?? 'Show data'}</summary>
          <div class="ts-table-scroll">
            <table aria-label={period()?.label}>
              <thead><tr><th scope="col">{props.bucketLabel ?? 'Time'}</th><th scope="col">{currentLabel()}</th>
                <Show when={active().hasPrevious}><th scope="col">{previousLabel()}</th></Show>
              </tr></thead>
              <tbody><For each={period()?.points}>{point => <tr>
                <th scope="row">{point.label}</th><td>{formatChartValue(point.current, props.formatValue)}</td>
                <Show when={active().hasPrevious}><td>{formatChartValue(point.previous, props.formatValue)}</td></Show>
              </tr>}</For></tbody>
            </table>
          </div>
        </details>
      </div>
    }</Show>
  </Chart>;
}
