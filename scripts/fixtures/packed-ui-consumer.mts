import {createElement as h} from 'react';
import {createComponent} from 'solid-js';
import {DataTable as ReactDataTable, Gauge as ReactGauge, Pagination as ReactPagination} from 'tesserae/react/ui';
import {DataTable as SolidDataTable, Gauge as SolidGauge, Pagination as SolidPagination} from 'tesserae/solid/ui';
import type {} from 'tesserae/framework.css';

type Supply = {id: string; name: string; stock: number};
const table = {
  id: 'supplies', caption: 'Workshop supplies',
  rows: [{id: 'mat', name: 'Cutting mats', stock: 6}],
  columns: [{id: 'name', label: 'Item', value: (row: Supply) => row.name, rowHeader: true},
    {id: 'stock', label: 'In stock', value: (row: Supply) => row.stock}],
  getRowId: (row: Supply) => row.id,
  searchLabel: 'Search supplies', searchQuery: 'floor protection', searchMode: 'manual' as const,
  onSearchChange(_query: string) {},
};
const pager = {label: 'Supply pages', page: 2, totalPages: 5, onPageChange(_page: number) {}};
const gauge = {label: 'Storage used', value: 60, max: 100};

export function reactView() {
  return h('main', {className: 'ts-scope'}, h(ReactDataTable<Supply>, table), h(ReactPagination, pager), h(ReactGauge, gauge));
}

export function solidView() {
  return [createComponent(SolidDataTable<Supply>, table), createComponent(SolidPagination, pager), createComponent(SolidGauge, gauge)];
}
