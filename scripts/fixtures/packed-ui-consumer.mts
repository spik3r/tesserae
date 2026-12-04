import {createElement as h, useState} from 'react';
import {createComponent, createMemo, createSignal, mergeProps} from 'solid-js';
import * as react from 'tesserae/react/ui';
import type {TableSelection, TableSort} from 'tesserae/react/ui';
import * as solid from 'tesserae/solid/ui';
import type {TableSelection as SolidTableSelection, TableSort as SolidTableSort} from 'tesserae/solid/ui';
import type {} from 'tesserae/framework.css';

type Supply = {id: string; name: string; stock: number; keyword: string; eligible: boolean};
type State = {query: string; sort: TableSort | null; page: number; selectedIds: string[]};
type Update = (update: (previous: State) => State) => void;

const supplies: readonly Supply[] = [
  {id: 'mat', name: 'Cutting mats', stock: 6, keyword: 'floor protection', eligible: true},
  {id: 'runner', name: 'Old runner', stock: 1, keyword: 'floor protection', eligible: false},
  {id: 'pad', name: 'Bench pads', stock: 2, keyword: 'floor protection', eligible: true},
  {id: 'cone', name: 'Safety cones', stock: 4, keyword: 'floor protection', eligible: true},
  {id: 'cover', name: 'Shelf covers', stock: 9, keyword: 'storage', eligible: true},
  {id: 'glove', name: 'Work gloves', stock: 12, keyword: 'protective supplies', eligible: true},
];
const columns = [
  {id: 'name', label: 'Item', value: (row: Supply) => row.name, rowHeader: true},
  {id: 'stock', label: 'In stock', value: (row: Supply) => row.stock, sortable: true},
];
const initial: State = {query: '', sort: null, page: 1, selectedIds: ['runner']};
const gauge = {label: 'Storage used', value: 60, max: 100};
const pageSize = 2;
const isRowSelectable = (row: Supply) => row.eligible;

// This local fixture stands in for an endpoint that supplies one page of a query.
function collection(state: State, update: Update) {
  const query = state.query.trim().toLowerCase();
  const matches = supplies.filter(row => `${row.name} ${row.keyword}`.toLowerCase().includes(query));
  if (state.sort?.id === 'stock') {
    const sign = state.sort.direction === 'ascending' ? 1 : -1;
    matches.sort((left, right) => sign * (left.stock - right.stock));
  }
  const offset = (state.page - 1) * pageSize;
  const rows = matches.slice(offset, offset + pageSize);
  return {
    table: {
      id: 'supplies', caption: 'Workshop supplies', rows, columns, getRowId: (row: Supply) => row.id,
      searchLabel: 'Search supplies', searchQuery: state.query, searchMode: 'manual' as const,
      onSearchChange: (query: string) => update(previous => ({...previous, query, page: 1})),
      sortState: state.sort, sortMode: 'manual' as const,
      onSortChange: (sort: SolidTableSort) => update(previous => ({...previous, sort, page: 1})),
      selection: {
        selectedIds: state.selectedIds, isRowSelectable,
        onChange: selectedIds => update(previous => ({...previous, selectedIds})),
      } satisfies TableSelection<Supply> & SolidTableSelection<Supply>,
    },
    pager: {label: 'Supply pages', page: state.page, totalPages: Math.ceil(matches.length / pageSize),
      onPageChange: (page: number) => update(previous => ({...previous, page}))},
    toolbar: {
      csvLabel: 'Download selected eligible rows on this page',
      csv: {filename: 'selected-supplies', headers: ['Item', 'In stock'],
        rows: rows.filter(row => isRowSelectable(row) && state.selectedIds.includes(row.id))
          .map(row => [row.name, row.stock])},
    },
  };
}

export function reactView() {
  const [state, update] = useState(initial);
  const {table, pager, toolbar} = collection(state, update);
  return h('main', {className: 'ts-scope'}, h(react.DataTable<Supply>, table), h(react.Pagination, pager),
    h(react.CollectionToolbar, toolbar), h(react.Gauge, gauge));
}

export function solidView() {
  const [state, update] = createSignal(initial);
  const view = createMemo(() => collection(state(), update));
  return [createComponent(solid.DataTable<Supply>, mergeProps(() => view().table)),
    createComponent(solid.Pagination, mergeProps(() => view().pager)),
    createComponent(solid.CollectionToolbar, mergeProps(() => view().toolbar)), createComponent(solid.Gauge, gauge)];
}
