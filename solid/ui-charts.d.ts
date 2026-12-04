import type { JSX } from 'solid-js';
import type { GaugeProps, BarChartProps, PieChartProps, TimelineChartProps } from '../common/ui-charts.js';

export type * from '../common/ui-charts.js';

export function Gauge(props: GaugeProps): JSX.Element;
export function BarChart(props: BarChartProps): JSX.Element;
export function PieChart(props: PieChartProps): JSX.Element;
export function TimelineChart(props: TimelineChartProps): JSX.Element;
