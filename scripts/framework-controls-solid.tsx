/** @jsxImportSource solid-js */
import { Button, CheckboxGroup, Input, LinkButton, RadioGroup, Select, Switch, Textarea } from 'tesserae/solid/ui';
import 'tesserae/framework.css';

const options = [{value: 'one', label: 'One'}, {value: 'two', label: 'Two'}] as const;
export const controls = <>
  <Button variant="primary" pressed>Save</Button>
  <LinkButton href="#details">Details</LinkButton>
  <Input id="date" label="Date" type="date" required />
  <Textarea id="notes" label="Notes" value="" readOnly />
  <Select id="pick" label="Choose" options={options} value="one" onValueChange={String} />
  <Switch id="active" label="Active" checked onCheckedChange={Boolean} />
  <RadioGroup name="mode" legend="Mode" options={options} value="one" onValueChange={String} />
  <CheckboxGroup name="filter" legend="Filters" options={options} value={['one']} onValueChange={Array.from} />
</>;

// @ts-expect-error Icon-only and regular links both require a destination.
<LinkButton>Details</LinkButton>;
// @ts-expect-error The Select API takes one native option value.
<Select id="wrong" label="Choose" options={options} value={['one']} onValueChange={String} />;
