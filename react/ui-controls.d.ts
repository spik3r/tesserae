import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react';
import type { ButtonVariant, FieldText, SelectProps, CheckProps, RadioGroupProps, CheckboxGroupProps } from '../common/ui-controls.js';

export type { ButtonVariant, ChoiceOption, FieldText, SelectProps, CheckProps, RadioGroupProps, CheckboxGroupProps } from '../common/ui-controls.js';
export { fieldAttributes, customFieldAttributes } from '../common/ui-controls.js';

type Native<Tag extends 'a' | 'button' | 'input' | 'textarea'> = Omit<ComponentPropsWithoutRef<Tag>, 'className'>;

export type ButtonProps = Omit<Native<'button'>, 'aria-pressed' | 'aria-busy'> & {variant?: ButtonVariant; pressed?: boolean; busy?: boolean};
export type LinkButtonProps = Native<'a'> & {href: string; variant?: ButtonVariant};
export type InputProps = Native<'input'> & FieldText;
export type TextareaProps = Native<'textarea'> & FieldText;

export function Button(props: ButtonProps): ReactElement;
export function LinkButton(props: LinkButtonProps): ReactElement;
export function Field(props: FieldText & {custom?: boolean; children: ReactNode}): ReactElement;
export function Input(props: InputProps): ReactElement;
export function Textarea(props: TextareaProps): ReactElement;
export function Select(props: SelectProps): ReactElement;
export function Checkbox(props: CheckProps): ReactElement;
export function Switch(props: CheckProps): ReactElement;
export function RadioGroup(props: RadioGroupProps): ReactElement;
export function CheckboxGroup(props: CheckboxGroupProps): ReactElement;
export function SegmentedControl(props: RadioGroupProps): ReactElement;
export function ChartFrame(props: {title: string; description?: string; actions?: ReactNode; children: ReactNode; alternative: ReactNode}): ReactElement;
export function EditorFrame(props: {label: string; actions?: ReactNode; children: ReactNode; diagnostics?: ReactNode}): ReactElement;
