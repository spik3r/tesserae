import { createElement as h, useLayoutEffect, useRef } from 'react';
import { layoutHref } from '../common/ui-layout.js';
import { controlId, fieldAttributes, customFieldAttributes, fieldLabelId, setSelectResetDefault, toggleChoice } from '../common/ui-controls.js';

export function Button({children, variant = 'secondary', type = 'button', pressed, busy = false, disabled, ...rest}) {
  return h('button', {...rest, type, className: 'ts-button', 'data-variant': variant,
    'aria-pressed': pressed, 'aria-busy': busy || undefined, disabled: disabled || busy}, children);
}

export function LinkButton({children, href, variant = 'secondary', ...rest}) {
  return h('a', {...rest, href: layoutHref(href), className: 'ts-button', 'data-variant': variant}, children);
}

export function Field({id, label, description, error, children, custom = false}) {
  return h('div', {className: 'ts-field'},
    custom ? h('span', {id: fieldLabelId(id), className: 'ts-field-label'}, label)
      : h('label', {htmlFor: controlId(id)}, label),
    children,
    description && h('p', {id: `${id}-description`, className: 'ts-field-help'}, description),
    error && h('p', {id: `${id}-error`, className: 'ts-field-error'}, error));
}

function textControl(tag, {id, label, description, error, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...rest}) {
  const control = h(tag, {...rest, ...fieldAttributes(id, description, error, describedBy, invalid), className: 'ts-input'});
  return h(Field, {id, label, description, error}, control);
}

export function Input(props) { return textControl('input', props); }
export function Textarea(props) { return textControl('textarea', props); }

export function Select({id, label, description, error, options, value, onValueChange, disabled, required, name,
  'aria-describedby': describedBy}) {
  const select = useRef(null);
  const initialValue = useRef(value);
  useLayoutEffect(() => setSelectResetDefault(select.current, initialValue.current), [options]);
  const optionsMarkup = options.map(option => h('option', {key: option.value, value: option.value, disabled: option.disabled}, option.label));
  return h(Field, {id, label, description, error}, h('select', {
    ...fieldAttributes(id, description, error, describedBy), className: 'ts-input', ref: select, value, name, disabled, required,
    onChange: event => onValueChange(event.currentTarget.value),
  }, optionsMarkup));
}

function binaryControl({id, label, description, error, checked, onCheckedChange, disabled, required, name, value}, role) {
  return h('div', {className: 'ts-field'},
    h('label', {className: 'ts-choice'},
      h('input', {...fieldAttributes(id, description, error), type: 'checkbox', role, name, value,
        checked, disabled, required, onChange: event => onCheckedChange?.(event.currentTarget.checked)}),
      label),
    description && h('p', {id: `${id}-description`, className: 'ts-field-help'}, description),
    error && h('p', {id: `${id}-error`, className: 'ts-field-error'}, error));
}

export function Checkbox(props) { return binaryControl(props, undefined); }
export function Switch(props) { return binaryControl(props, 'switch'); }

function choices({legend, name, options, value, onValueChange, disabled, required}, type, segmented = false) {
  const multiple = type === 'checkbox';
  return h('fieldset', {className: segmented ? 'ts-choices ts-segmented' : 'ts-choices', disabled},
    h('legend', null, legend),
    h('div', {className: 'ts-choice-list'}, options.map(option => h('label', {key: option.value, className: 'ts-choice'},
      h('input', {type, name, value: option.value, disabled: option.disabled, required: !multiple && required,
        checked: multiple ? value.includes(option.value) : value === option.value,
        onChange: event => onValueChange(multiple ? toggleChoice(value, option.value, event.currentTarget.checked) : option.value)}),
      h('span', null, option.label)))));
}

export function RadioGroup(props) { return choices(props, 'radio'); }
export function CheckboxGroup(props) { return choices(props, 'checkbox'); }
export function SegmentedControl(props) { return choices(props, 'radio', true); }

export function ChartFrame({title, description, children, alternative, actions}) {
  return h('figure', {className: 'ts-chart-frame'},
    h('figcaption', {className: 'ts-frame-heading'}, h('strong', null, title),
      description && h('p', null, description)),
    actions,
    h('div', {className: 'ts-chart-content'}, children),
    alternative);
}

export function EditorFrame({label, children, actions, diagnostics}) {
  return h('section', {className: 'ts-editor-frame', 'aria-label': label},
    actions,
    h('div', {className: 'ts-editor-content'}, children),
    diagnostics);
}

export { fieldAttributes, customFieldAttributes };
