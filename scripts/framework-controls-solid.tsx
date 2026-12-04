/** @jsxImportSource solid-js */
import { ActionMenu, Button, CheckboxGroup, DataTable, Dialog, Input, LinkButton, RadioGroup, Select, Switch, Tabs, Textarea } from 'tesserae/solid/ui';
import { CollectionToolbar, ContextNotice, DetailGrid, OverviewLayout, RecordGroup, RecordIdentity, RowActionMenu, SummaryStrip } from 'tesserae/solid/ui';
import 'tesserae/framework.css';

const options = [{value: 'one', label: 'One'}, {value: 'two', label: 'Two'}] as const;
export const controls = <>
  <Button variant="primary" pressed>Save</Button>
  <LinkButton href="#details">Details</LinkButton>
  <Input id="date" label="Date" type="date" defaultValue="2026-12-03" required />
  <Textarea id="notes" label="Notes" value="" readOnly />
  <Select id="pick" label="Choose" options={options} value="one" onValueChange={String} />
  <Switch id="active" label="Active" checked onCheckedChange={Boolean} />
  <RadioGroup name="mode" legend="Mode" options={options} value="one" onValueChange={String} />
  <CheckboxGroup name="filter" legend="Filters" options={options} value={['one']} onValueChange={Array.from} />
  <DataTable id="table" caption="Records" rows={[{id: 'one', name: 'First'}]} getRowId={row => row.id}
    columns={[{id: 'name', label: 'Name', value: row => row.name, sortable: true}]} />
  <Dialog open={false} onOpenChange={Boolean} title="Details">Record detail</Dialog>
  <ActionMenu label="Actions" items={[{id: 'save', label:'Save', onSelect: () => {}}]} />
  <Tabs id="views" value="records" items={[{id: 'records', label: 'Records', content: <p>Records</p>}]} />
</>;

// @ts-expect-error Icon-only and regular links both require a destination.
<LinkButton>Details</LinkButton>;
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
