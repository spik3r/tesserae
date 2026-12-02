import { createElement } from 'react';
import { createDashboardComponents } from './dashboard.js';

export const {Dashboard, Metric, Status, Progress, Table} = createDashboardComponents(createElement);
