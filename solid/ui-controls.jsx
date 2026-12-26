import { createEffect, createMemo, For, on, Show, splitProps, untrack } from 'solid-js';
import { isServer } from 'solid-js/web';
import { layoutHref, navigationKeys as keysByOccurrence } from '../common/ui-layout.js';
import { controlId, fieldAttributes, customFieldAttributes, fieldLabelId, setSelectResetDefault, toggleChoice } from '../common/ui-controls.js';

export function Button(props) {
  const [local, rest] = splitProps(props, ['children', 'variant', 'type', 'pressed', 'busy', 'disabled']);
  return <button {...rest} type={local.type ?? 'button'} class="ts-button" data-variant={local.variant ?? 'secondary'}
    aria-pressed={local.pressed} aria-busy={local.busy || undefined} disabled={local.disabled || local.busy}>{local.children}</button>;
}

export function LinkButton(props) {
  const [local, rest] = splitProps(props, ['children', 'variant', 'href']);
  return <a {...rest} href={layoutHref(local.href)} class="ts-button" data-variant={local.variant ?? 'secondary'}>{local.children}</a>;
}

function Messages(props) {
  return <>
    <Show when={props.description}><p id={`${props.id}-description`} class="ts-field-help">{props.description}</p></Show>
    <Show when={props.error}><p id={`${props.id}-error`} class="ts-field-error">{props.error}</p></Show>
  </>;
}

export function Field(props) {
  return <div class="ts-field">
    {props.custom
      ? <span id={fieldLabelId(props.id)} class="ts-field-label">{props.label}</span>
      : <label for={controlId(props.id)}>{props.label}</label>}
    {props.children}
    <Messages id={props.id} description={props.description} error={props.error} />
  </div>;
}

function textareaText(value) {
  const text = value == null ? '' : String(value);
  // The HTML parser consumes the first line break immediately after <textarea>.
  return /^[\r\n]/u.test(text) ? `\n${text}` : text;
}

function TextControl(props) {
  const [local, rest] = splitProps(props, ['tag', 'id', 'label', 'description', 'error',
    'aria-describedby', 'aria-invalid', 'value', 'defaultValue']);
  const initialValue = local.value ?? local.defaultValue;
  const controlled = local.value !== undefined;
  const live = () => controlled ? {value: local.value} : {};
  const resetDefault = () => (controlled ? local.value : initialValue) ?? '';
  const attrs = () => fieldAttributes(local.id, local.description, local.error,
    local['aria-describedby'], local['aria-invalid']);
  return <Field id={local.id} label={local.label} description={local.description} error={local.error}>
    {local.tag === 'input'
      ? isServer
        ? <input {...rest} {...attrs()} class="ts-input" value={initialValue} />
        : <input {...rest} {...attrs()} class="ts-input" prop:defaultValue={resetDefault()} {...live()} />
      : isServer
        ? <textarea {...rest} {...attrs()} class="ts-input">{textareaText(initialValue)}</textarea>
        : <textarea {...rest} {...attrs()} class="ts-input" prop:defaultValue={resetDefault()} {...live()} />}
  </Field>;
}

export function Input(props) { return <TextControl {...props} tag="input" />; }
export function Textarea(props) { return <TextControl {...props} tag="textarea" />; }

export function Select(props) {
  let select;
  const initialValue = untrack(() => props.value);
  createEffect(on(() => props.options, () => setSelectResetDefault(select, initialValue)));
  return <Field id={props.id} label={props.label} description={props.description} error={props.error}>
    <select {...fieldAttributes(props.id, props.description, props.error, props['aria-describedby'])}
      class="ts-input" ref={select} name={props.name} disabled={props.disabled} required={props.required}
      value={props.value} onChange={event => {
        props.onValueChange(event.currentTarget.value);
        event.currentTarget.value = props.value;
      }}>
      <For each={props.options}>{option => <option value={option.value} disabled={option.disabled}
        selected={option.value === props.value}>{option.label}</option>}</For>
    </select>
  </Field>;
}

function BinaryControl(props) {
  // Snapshot the reset default without rewriting checked state during hydration.
  const defaultChecked = createMemo(() => untrack(() => props.checked));
  return <div class="ts-field">
    <label class="ts-choice">
      <input {...fieldAttributes(props.id, props.description, props.error)} type="checkbox" role={props.role}
        name={props.name} value={props.value} defaultChecked={isServer ? undefined : defaultChecked()}
        checked={props.checked} disabled={props.disabled} required={props.required}
        onChange={event => {
          props.onCheckedChange?.(event.currentTarget.checked);
          event.currentTarget.checked = props.checked;
        }} />
      {props.label}
    </label>
    <Messages id={props.id} description={props.description} error={props.error} />
  </div>;
}

export function Checkbox(props) { return <BinaryControl {...props} />; }
export function Switch(props) { return <BinaryControl {...props} role="switch" />; }

function Choices(props) {
  const multiple = () => props.type === 'checkbox';
  const optionsByKey = createMemo(() => new Map(keysByOccurrence(props.options, option => option.value)
    .map(({key, item}) => [key, item])));
  const checked = option => multiple() ? props.value.includes(option.value) : props.value === option.value;
  function changed(event, option) {
    const input = event.currentTarget;
    // The host may synchronously remove this option during onValueChange.
    const group = input.closest('fieldset');
    props.onValueChange(multiple() ? toggleChoice(props.value, option.value, input.checked) : option.value);
    for (const choice of group.elements) {
      choice.checked = multiple() ? props.value.includes(choice.value) : props.value === choice.value;
    }
  }
  return <fieldset class={props.segmented ? 'ts-choices ts-segmented' : 'ts-choices'} disabled={props.disabled}>
    <legend>{props.legend}</legend>
    <div class="ts-choice-list">
      <For each={[...optionsByKey().keys()]}>{key => {
        // A removed choice keeps its last option until the keyed list disposes it.
        const option = createMemo(previous => optionsByKey().get(key) ?? previous);
        // Snapshot the reset default and let Solid skip writes to hydrated inputs.
        const defaultChecked = createMemo(() => untrack(() => checked(option())));
        return <label class="ts-choice">
          <input type={props.type} name={props.name} value={option().value} disabled={option().disabled}
            required={!multiple() && props.required} defaultChecked={isServer ? undefined : defaultChecked()}
            checked={checked(option())} onChange={event => changed(event, option())} />
          <span>{option().label}</span>
        </label>;
      }}</For>
    </div>
  </fieldset>;
}

export function RadioGroup(props) { return <Choices {...props} type="radio" />; }
export function CheckboxGroup(props) { return <Choices {...props} type="checkbox" />; }
export function SegmentedControl(props) { return <Choices {...props} type="radio" segmented />; }

export function ChartFrame(props) {
  return <figure class="ts-chart-frame">
    <figcaption class="ts-frame-heading"><strong>{props.title}</strong>
      <Show when={props.description}><p>{props.description}</p></Show>
    </figcaption>
    {props.actions}
    <div class="ts-chart-content">{props.children}</div>
    {props.alternative}
  </figure>;
}

export function EditorFrame(props) {
  return <section class="ts-editor-frame" aria-label={props.label}>
    {props.actions}
    <div class="ts-editor-content">{props.children}</div>
    {props.diagnostics}
  </section>;
}

export { fieldAttributes, customFieldAttributes };
