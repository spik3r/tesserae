import type { ReactElement } from 'react';
import type { GaugeProps, BarChartProps, PieChartProps, TimelineChartProps } from '../common/ui-charts.js';

export type * from '../common/ui-charts.js';

export function Gauge(props: GaugeProps): ReactElement;
export function BarChart(props: BarChartProps): ReactElement;
export function PieChart(props: PieChartProps): ReactElement;
export function TimelineChart(props: TimelineChartProps): ReactElement;
