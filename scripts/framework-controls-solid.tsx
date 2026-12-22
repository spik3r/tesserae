/** @jsxImportSource solid-js */
import { ActionMenu, Button, Field, customFieldAttributes, CheckboxGroup, DataTable, Dialog, Input, LinkButton, Popover, RadioGroup, Select, Switch, Tabs, Textarea } from 'tesserae/solid/ui';
import { AppliedFilters, Pagination, CollectionToolbar, ContextNotice, DetailGrid, OverviewLayout, RecordGroup, RecordIdentity, RowActionMenu, SummaryStrip } from 'tesserae/solid/ui';
import { BarChart, Gauge, PieChart, TimelineChart } from 'tesserae/solid/ui';
import 'tesserae/framework.css';

const options = [{value: 'one', label: 'One'}, {value: 'two', label: 'Two'}] as const;
export const controls = <>
  <Button variant="primary" pressed>Save</Button>
  <LinkButton href="#details">Details</LinkButton>
  <Input id="date" label="Date" type="date" defaultValue="2026-12-03" required />
  <Textarea id="notes" label="Notes" value="" readOnly />
  <Field custom id="custom" label="Custom editor" description="Help">
    <div role="textbox" contentEditable {...customFieldAttributes('custom', 'Help')} />
  </Field>
  <Select id="pick" label="Choose" options={options} value="one" onValueChange={String} />
  <Switch id="active" label="Active" checked onCheckedChange={Boolean} />
  <RadioGroup name="mode" legend="Mode" options={options} value="one" onValueChange={String} />
  <CheckboxGroup name="filter" legend="Filters" options={options} value={['one']} onValueChange={Array.from} />
  <DataTable id="table" caption="Records" rows={[{id: 'one', name: 'First'}]} getRowId={row => row.id}
    columns={[{id: 'name', label: 'Name', value: row => row.name, sortable: true}]}
    searchLabel="Search records" searchQuery="first" searchMode="manual" onSearchChange={query => query.trim()}
    sortState={{id: 'name', direction: 'descending'}} sortMode="manual" onSortChange={sort => sort.id}
    selection={{selectedIds: ['one'], onChange: ids => ids.join(','), isRowSelectable: row => row.id !== 'archived',
      getRowLabel: row => `Select ${row.name}`}} />
  <Dialog open={false} onOpenChange={Boolean} title="Details">Record detail</Dialog>
  <ActionMenu label="Actions" items={[{id: 'save', label:'Save', onSelect: () => {}}]} />
  <Popover id="filters" label="Filters" anchored><input name="query" /></Popover>
  <Tabs id="views" value="records" items={[{id: 'records', label: 'Records', content: <p>Records</p>}]} />
</>;

// @ts-expect-error Icon-only and regular links both require a destination.
<LinkButton>Details</LinkButton>;
// @ts-expect-error Anchoring takes a boolean.
<Popover id="filters" label="Filters" anchored="true" />;
// @ts-expect-error The Select API takes one native option value.
<Select id="wrong" label="Choose" options={options} value={['one']} onValueChange={String} />;


export const collection = <OverviewLayout header={<h1>Equipment ledger</h1>}
  summary={<SummaryStrip label="Equipment totals" items={[{id: 'ready', label: 'Ready', value: 0}]} />}
  context={<ContextNotice title="Collection notes">Review checked-in items.</ContextNotice>}>
  <RecordGroup title="Workshop kits" countLabel="1 item" defaultOpen>
    <RecordIdentity title="Ceramics kit" secondary="Indoor equipment" />
    <DetailGrid headingLevel={3} sections={[{id: 'care', title: 'Handling', content: <p>Store upright.</p>}]} />
  </RecordGroup>
</OverviewLayout>;

export const collectionActions = <>
  <CollectionToolbar groupsId="groups" print csv={{headers: ['Name'], rows: [['Ceramics kit']]}} />
  <RowActionMenu rowLabel="Ceramics kit" items={[{id: 'review', label: 'Review', onSelect() {}}]} />
</>;

const items = [{id: 'east', label: 'East', value: 14}] as const;
export const charts = <>
  <Gauge label="Buffer usage" value={77} color="#277a66"
    thresholds={[{from: 65, tone: 'warning'}, {from: 85, color: '#ae2c3d'}]} />
  <BarChart label="Service volume" items={items} />
  <PieChart label="Job mix" items={items} />
  <TimelineChart label="Throughput" variant="area" defaultValue="hour" periods={[
    {id: 'hour', label: 'This hour', points: [{label: ':00', current: null, previous: 11}]},
  ]} />
</>;

export const collectionNavigation = <>
  <AppliedFilters items={[{id: 'status', label: 'Status: Ready'}]} onRemove={String} />
  <Pagination page={1} totalPages={12} onPageChange={Number} getPageLabel={page => `Page ${page}`} />
</>;
