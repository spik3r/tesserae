export interface ChartProps {
  label: string;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
}

export type GaugeTone = 'positive' | 'warning' | 'danger';

export type GaugeThreshold = {from: number} & (
  {tone: GaugeTone; color?: string} | {color: string; tone?: GaugeTone}
);

export interface GaugeProps extends ChartProps {
  value: number | null;
  min?: number;
  max?: number;
  color?: string;
  thresholds?: readonly GaugeThreshold[];
}

export interface ChartItem {
  id: string;
  label: string;
  value: number;
}

export interface BarChartProps extends ChartProps {
  items: readonly ChartItem[];
}

export interface PieChartProps extends ChartProps {
  items: readonly ChartItem[];
}

export interface TimelinePoint {
  label: string;
  current: number | null;
  previous?: number | null;
}

export interface TimelinePeriod {
  id: string;
  label: string;
  points: readonly TimelinePoint[];
}

export interface TimelineChartProps extends ChartProps {
  periods: readonly TimelinePeriod[];
  variant?: 'line' | 'area';
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  periodLabel?: string;
  currentLabel?: string;
  previousLabel?: string;
  bucketLabel?: string;
  tableLabel?: string;
}
