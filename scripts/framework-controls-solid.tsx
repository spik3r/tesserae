/** @jsxImportSource solid-js */
import { ActionMenu, Button, CheckboxGroup, DataTable, Dialog, Input, LinkButton, RadioGroup, Select, Switch, Tabs, Textarea } from 'tesserae/solid/ui';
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
