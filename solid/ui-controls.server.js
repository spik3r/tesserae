// Generated from solid/ui-controls.jsx by node solid/build.mjs.
import { ssrAttribute as _$ssrAttribute } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { ssr as _$ssr } from "solid-js/web";
import { ssrHydrationKey as _$ssrHydrationKey } from "solid-js/web";
import { ssrElement as _$ssrElement } from "solid-js/web";
import { mergeProps as _$mergeProps } from "solid-js/web";
import { escape as _$escape } from "solid-js/web";
var _tmpl$ = ["<p", " id=\"", "\" class=\"ts-field-help\">", "</p>"],
  _tmpl$2 = ["<p", " id=\"", "\" class=\"ts-field-error\">", "</p>"],
  _tmpl$3 = ["<div", " class=\"ts-field\"><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></div>"],
  _tmpl$4 = ["<span", " class=\"ts-field-label\">", "</span>"],
  _tmpl$5 = ["<label", ">", "</label>"],
  _tmpl$6 = ["<option", "", "", ">", "</option>"],
  _tmpl$7 = ["<div", " class=\"ts-field\"><label class=\"ts-choice\">", "<!--$-->", "<!--/--></label><!--$-->", "<!--/--></div>"],
  _tmpl$8 = ["<fieldset", "", "><legend>", "</legend><div class=\"ts-choice-list\">", "</div></fieldset>"],
  _tmpl$9 = ["<label", " class=\"ts-choice\"><input", "", "", "", "", "><span>", "</span></label>"],
  _tmpl$0 = ["<p", ">", "</p>"],
  _tmpl$1 = ["<figure", " class=\"ts-chart-frame\"><figcaption class=\"ts-frame-heading\"><strong>", "</strong><!--$-->", "<!--/--></figcaption><!--$-->", "<!--/--><div class=\"ts-chart-content\">", "</div><!--$-->", "<!--/--></figure>"],
  _tmpl$10 = ["<section", " class=\"ts-editor-frame\"", "><!--$-->", "<!--/--><div class=\"ts-editor-content\">", "</div><!--$-->", "<!--/--></section>"];
import { createEffect, createMemo, For, on, Show, splitProps, untrack } from 'solid-js';
import { isServer } from 'solid-js/web';
import { layoutHref, navigationKeys as keysByOccurrence } from '../common/ui-layout.js';
import { controlId, fieldAttributes, customFieldAttributes, fieldLabelId, setSelectResetDefault, toggleChoice } from '../common/ui-controls.js';
export function Button(props) {
  const [local, rest] = splitProps(props, ['children', 'variant', 'type', 'pressed', 'busy', 'disabled']);
  return _$ssrElement("button", _$mergeProps(rest, {
    get type() {
      return local.type ?? 'button';
    },
    "class": "ts-button",
    get ["data-variant"]() {
      return local.variant ?? 'secondary';
    },
    get ["aria-pressed"]() {
      return local.pressed;
    },
    get ["aria-busy"]() {
      return local.busy || undefined;
    },
    get disabled() {
      return local.disabled || local.busy;
    }
  }), () => _$escape(local.children), true);
}
export function LinkButton(props) {
  const [local, rest] = splitProps(props, ['children', 'variant', 'href']);
  return _$ssrElement("a", _$mergeProps(rest, {
    get href() {
      return layoutHref(local.href);
    },
    "class": "ts-button",
    get ["data-variant"]() {
      return local.variant ?? 'secondary';
    }
  }), () => _$escape(local.children), true);
}
function Messages(props) {
  return [_$createComponent(Show, {
    get when() {
      return props.description;
    },
    get children() {
      return _$ssr(_tmpl$, _$ssrHydrationKey(), `${_$escape(props.id, true)}-description`, _$escape(props.description));
    }
  }), _$createComponent(Show, {
    get when() {
      return props.error;
    },
    get children() {
      return _$ssr(_tmpl$2, _$ssrHydrationKey(), `${_$escape(props.id, true)}-error`, _$escape(props.error));
    }
  })];
}
export function Field(props) {
  return _$ssr(_tmpl$3, _$ssrHydrationKey(), props.custom ? _$ssr(_tmpl$4, _$ssrHydrationKey() + _$ssrAttribute("id", _$escape(fieldLabelId(props.id), true), false), _$escape(props.label)) : _$ssr(_tmpl$5, _$ssrHydrationKey() + _$ssrAttribute("for", _$escape(controlId(props.id), true), false), _$escape(props.label)), _$escape(props.children), _$escape(_$createComponent(Messages, {
    get id() {
      return props.id;
    },
    get description() {
      return props.description;
    },
    get error() {
      return props.error;
    }
  })));
}
function textareaText(value) {
  const text = value == null ? '' : String(value);
  // The HTML parser consumes the first line break immediately after <textarea>.
  return /^[\r\n]/u.test(text) ? `\n${text}` : text;
}
function TextControl(props) {
  const [local, rest] = splitProps(props, ['tag', 'id', 'label', 'description', 'error', 'aria-describedby', 'aria-invalid', 'value', 'defaultValue']);
  const initialValue = local.value ?? local.defaultValue;
  const controlled = local.value !== undefined;
  const live = () => controlled ? {
    value: local.value
  } : {};
  const resetDefault = () => (controlled ? local.value : initialValue) ?? '';
  const attrs = () => fieldAttributes(local.id, local.description, local.error, local['aria-describedby'], local['aria-invalid']);
  return _$createComponent(Field, {
    get id() {
      return local.id;
    },
    get label() {
      return local.label;
    },
    get description() {
      return local.description;
    },
    get error() {
      return local.error;
    },
    get children() {
      return local.tag === 'input' ? isServer ? _$ssrElement("input", _$mergeProps(rest, attrs, {
        "class": "ts-input",
        value: initialValue
      }), undefined, true) : _$ssrElement("input", _$mergeProps(rest, attrs, {
        "class": "ts-input"
      }, live), undefined, true) : isServer ? _$ssrElement("textarea", _$mergeProps(rest, attrs, {
        "class": "ts-input"
      }), () => _$escape(textareaText(initialValue)), true) : _$ssrElement("textarea", _$mergeProps(rest, attrs, {
        "class": "ts-input"
      }, live), undefined, true);
    }
  });
}
export function Input(props) {
  return _$createComponent(TextControl, _$mergeProps(props, {
    tag: "input"
  }));
}
export function Textarea(props) {
  return _$createComponent(TextControl, _$mergeProps(props, {
    tag: "textarea"
  }));
}
export function Select(props) {
  let select;
  const initialValue = untrack(() => props.value);
  createEffect(on(() => props.options, () => setSelectResetDefault(select, initialValue)));
  return _$createComponent(Field, {
    get id() {
      return props.id;
    },
    get label() {
      return props.label;
    },
    get description() {
      return props.description;
    },
    get error() {
      return props.error;
    },
    get children() {
      return _$ssrElement("select", _$mergeProps(() => fieldAttributes(props.id, props.description, props.error, props['aria-describedby']), {
        "class": "ts-input",
        get name() {
          return props.name;
        },
        get disabled() {
          return props.disabled;
        },
        get required() {
          return props.required;
        },
        get value() {
          return props.value;
        }
      }), () => _$escape(_$createComponent(For, {
        get each() {
          return props.options;
        },
        children: option => _$ssr(_tmpl$6, _$ssrHydrationKey() + _$ssrAttribute("value", _$escape(option.value, true), false), _$ssrAttribute("disabled", option.disabled, true), _$ssrAttribute("selected", option.value === props.value, true), _$escape(option.label))
      })), true);
    }
  });
}
function BinaryControl(props) {
  // Snapshot the reset default without rewriting checked state during hydration.
  const defaultChecked = createMemo(() => untrack(() => props.checked));
  return _$ssr(_tmpl$7, _$ssrHydrationKey(), _$ssrElement("input", _$mergeProps(() => fieldAttributes(props.id, props.description, props.error), {
    type: "checkbox",
    get role() {
      return props.role;
    },
    get name() {
      return props.name;
    },
    get value() {
      return props.value;
    },
    get defaultChecked() {
      return isServer ? undefined : defaultChecked();
    },
    get checked() {
      return props.checked;
    },
    get disabled() {
      return props.disabled;
    },
    get required() {
      return props.required;
    }
  }), undefined, false), _$escape(props.label), _$escape(_$createComponent(Messages, {
    get id() {
      return props.id;
    },
    get description() {
      return props.description;
    },
    get error() {
      return props.error;
    }
  })));
}
export function Checkbox(props) {
  return _$createComponent(BinaryControl, props);
}
export function Switch(props) {
  return _$createComponent(BinaryControl, _$mergeProps(props, {
    role: "switch"
  }));
}
function Choices(props) {
  const multiple = () => props.type === 'checkbox';
  const optionsByKey = createMemo(() => new Map(keysByOccurrence(props.options, option => option.value).map(({
    key,
    item
  }) => [key, item])));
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
  return _$ssr(_tmpl$8, _$ssrHydrationKey() + _$ssrAttribute("class", props.segmented ? "ts-choices ts-segmented" : "ts-choices", false), _$ssrAttribute("disabled", props.disabled, true), _$escape(props.legend), _$escape(_$createComponent(For, {
    get each() {
      return [...optionsByKey().keys()];
    },
    children: key => {
      // A removed choice keeps its last option until the keyed list disposes it.
      const option = createMemo(previous => optionsByKey().get(key) ?? previous);
      // Snapshot the reset default and let Solid skip writes to hydrated inputs.
      const defaultChecked = createMemo(() => untrack(() => checked(option())));
      return _$ssr(_tmpl$9, _$ssrHydrationKey(), _$ssrAttribute("type", _$escape(props.type, true), false) + _$ssrAttribute("name", _$escape(props.name, true), false) + _$ssrAttribute("value", _$escape(option().value, true), false), _$ssrAttribute("disabled", option().disabled, true), _$ssrAttribute("required", !multiple() && props.required, true), _$ssrAttribute("defaultchecked", isServer ? undefined : defaultChecked(), true), _$ssrAttribute("checked", checked(option()), true), _$escape(option().label));
    }
  })));
}
export function RadioGroup(props) {
  return _$createComponent(Choices, _$mergeProps(props, {
    type: "radio"
  }));
}
export function CheckboxGroup(props) {
  return _$createComponent(Choices, _$mergeProps(props, {
    type: "checkbox"
  }));
}
export function SegmentedControl(props) {
  return _$createComponent(Choices, _$mergeProps(props, {
    type: "radio",
    segmented: true
  }));
}
export function ChartFrame(props) {
  return _$ssr(_tmpl$1, _$ssrHydrationKey(), _$escape(props.title), _$escape(_$createComponent(Show, {
    get when() {
      return props.description;
    },
    get children() {
      return _$ssr(_tmpl$0, _$ssrHydrationKey(), _$escape(props.description));
    }
  })), _$escape(props.actions), _$escape(props.children), _$escape(props.alternative));
}
export function EditorFrame(props) {
  return _$ssr(_tmpl$10, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.label, true), false), _$escape(props.actions), _$escape(props.children), _$escape(props.diagnostics));
}
export { fieldAttributes, customFieldAttributes };
