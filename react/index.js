import { createElement } from 'react';
import { createPresentationComponents } from './dashboard.js';

export const {
  Dashboard, Report, Metric, Status, Progress, Table, Section, Callout, Metadata, GroupedTable, Recommendations,
} = createPresentationComponents(createElement);
