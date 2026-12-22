import type { JSX } from 'solid-js';
import type { ButtonVariant, FieldText, SelectProps, CheckProps, RadioGroupProps, CheckboxGroupProps } from '../common/ui-controls.js';

export type { ButtonVariant, ChoiceOption, FieldText, SelectProps, CheckProps, RadioGroupProps, CheckboxGroupProps } from '../common/ui-controls.js';
export { fieldAttributes, customFieldAttributes } from '../common/ui-controls.js';

type Native<Props> = Omit<Props, 'class' | 'className' | 'classList'>;

export type ButtonProps = Omit<Native<JSX.ButtonHTMLAttributes<HTMLButtonElement>>, 'aria-pressed' | 'aria-busy'> & {variant?: ButtonVariant; pressed?: boolean; busy?: boolean};
export type LinkButtonProps = Native<JSX.AnchorHTMLAttributes<HTMLAnchorElement>> & {href: string; variant?: ButtonVariant};
export type InputProps = Native<JSX.InputHTMLAttributes<HTMLInputElement>> & FieldText & {defaultValue?: string | number | undefined};
export type TextareaProps = Native<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>> & FieldText & {defaultValue?: string | number | undefined};

export function Button(props: ButtonProps): JSX.Element;
export function LinkButton(props: LinkButtonProps): JSX.Element;
export function Field(props: FieldText & {custom?: boolean; children: JSX.Element}): JSX.Element;
export function Input(props: InputProps): JSX.Element;
export function Textarea(props: TextareaProps): JSX.Element;
export function Select(props: SelectProps): JSX.Element;
export function Checkbox(props: CheckProps): JSX.Element;
export function Switch(props: CheckProps): JSX.Element;
export function RadioGroup(props: RadioGroupProps): JSX.Element;
export function CheckboxGroup(props: CheckboxGroupProps): JSX.Element;
export function SegmentedControl(props: RadioGroupProps): JSX.Element;
export function ChartFrame(props: {title: string; description?: string; actions?: JSX.Element; children: JSX.Element; alternative: JSX.Element}): JSX.Element;
export function EditorFrame(props: {label: string; actions?: JSX.Element; children: JSX.Element; diagnostics?: JSX.Element}): JSX.Element;
