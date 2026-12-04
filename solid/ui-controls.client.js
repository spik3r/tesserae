// Generated from solid/ui-controls.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
import { className as _$className } from "solid-js/web";
import { setProperty as _$setProperty } from "solid-js/web";
import { use as _$use } from "solid-js/web";
import { getNextMarker as _$getNextMarker } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { setAttribute as _$setAttribute } from "solid-js/web";
import { effect as _$effect } from "solid-js/web";
import { getNextElement as _$getNextElement } from "solid-js/web";
import { runHydrationEvents as _$runHydrationEvents } from "solid-js/web";
import { insert as _$insert } from "solid-js/web";
import { spread as _$spread } from "solid-js/web";
import { mergeProps as _$mergeProps } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<a>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<p class=ts-field-help>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<p class=ts-field-error>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=ts-field><label></label><!$><!/><!$><!/>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<input>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<textarea>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<select>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<option>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class=ts-field><label class=ts-choice><input><!$><!/></label><!$><!/>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<fieldset><legend></legend><div class=ts-choice-list>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<label class=ts-choice><input><span>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<p>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<figure class=ts-chart-frame><figcaption class=ts-frame-heading><strong></strong><!$><!/></figcaption><!$><!/><div class=ts-chart-content></div><!$><!/>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<section class=ts-editor-frame><!$><!/><div class=ts-editor-content></div><!$><!/>`);
import { createEffect, createMemo, For, on, Show, splitProps, untrack } from 'solid-js';
import { isServer } from 'solid-js/web';
import { layoutHref, navigationKeys as keysByOccurrence } from '../common/ui-layout.js';
import { controlId, fieldAttributes, setSelectResetDefault, toggleChoice } from '../common/ui-controls.js';
export function Button(props) {
  const [local, rest] = splitProps(props, ['children', 'variant', 'type', 'pressed', 'busy', 'disabled']);
  return (() => {
    var _el$ = _$getNextElement(_tmpl$);
    _$spread(_el$, _$mergeProps(rest, {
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
    }), false, true);
    _$insert(_el$, () => local.children);
    _$runHydrationEvents();
    return _el$;
  })();
}
export function LinkButton(props) {
  const [local, rest] = splitProps(props, ['children', 'variant', 'href']);
  return (() => {
    var _el$2 = _$getNextElement(_tmpl$2);
    _$spread(_el$2, _$mergeProps(rest, {
      get href() {
        return layoutHref(local.href);
      },
      "class": "ts-button",
      get ["data-variant"]() {
        return local.variant ?? 'secondary';
      }
    }), false, true);
    _$insert(_el$2, () => local.children);
    _$runHydrationEvents();
    return _el$2;
  })();
}
function Messages(props) {
  return [_$createComponent(Show, {
    get when() {
      return props.description;
    },
    get children() {
      var _el$3 = _$getNextElement(_tmpl$3);
      _$insert(_el$3, () => props.description);
      _$effect(() => _$setAttribute(_el$3, "id", `${props.id}-description`));
      return _el$3;
    }
  }), _$createComponent(Show, {
    get when() {
      return props.error;
    },
    get children() {
      var _el$4 = _$getNextElement(_tmpl$4);
      _$insert(_el$4, () => props.error);
      _$effect(() => _$setAttribute(_el$4, "id", `${props.id}-error`));
      return _el$4;
    }
  })];
}
export function Field(props) {
  return (() => {
    var _el$5 = _$getNextElement(_tmpl$5),
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.nextSibling,
      [_el$8, _co$] = _$getNextMarker(_el$7.nextSibling),
      _el$9 = _el$8.nextSibling,
      [_el$0, _co$2] = _$getNextMarker(_el$9.nextSibling);
    _$insert(_el$6, () => props.label);
    _$insert(_el$5, () => props.children, _el$8, _co$);
    _$insert(_el$5, _$createComponent(Messages, {
      get id() {
        return props.id;
      },
      get description() {
        return props.description;
      },
      get error() {
        return props.error;
      }
    }), _el$0, _co$2);
    _$effect(() => _$setAttribute(_el$6, "for", controlId(props.id)));
    return _el$5;
  })();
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
      return _$memo(() => local.tag === 'input')() ? isServer ? (() => {
        var _el$1 = _$getNextElement(_tmpl$6);
        _$spread(_el$1, _$mergeProps(rest, attrs, {
          "class": "ts-input",
          "value": initialValue
        }), false, false);
        _$runHydrationEvents();
        return _el$1;
      })() : (() => {
        var _el$10 = _$getNextElement(_tmpl$6);
        _$spread(_el$10, _$mergeProps(rest, attrs, {
          "class": "ts-input"
        }, live), false, false);
        _$effect(() => _el$10.defaultValue = resetDefault());
        _$runHydrationEvents();
        return _el$10;
      })() : isServer ? (() => {
        var _el$11 = _$getNextElement(_tmpl$7);
        _$spread(_el$11, _$mergeProps(rest, attrs, {
          "class": "ts-input"
        }), false, true);
        _$insert(_el$11, () => textareaText(initialValue));
        _$runHydrationEvents();
        return _el$11;
      })() : (() => {
        var _el$12 = _$getNextElement(_tmpl$7);
        _$spread(_el$12, _$mergeProps(rest, attrs, {
          "class": "ts-input"
        }, live), false, false);
        _$effect(() => _el$12.defaultValue = resetDefault());
        _$runHydrationEvents();
        return _el$12;
      })();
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
      var _el$13 = _$getNextElement(_tmpl$8);
      var _ref$ = select;
      typeof _ref$ === "function" ? _$use(_ref$, _el$13) : select = _el$13;
      _$spread(_el$13, _$mergeProps(() => fieldAttributes(props.id, props.description, props.error, props['aria-describedby']), {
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
        },
        "onChange": event => {
          props.onValueChange(event.currentTarget.value);
          event.currentTarget.value = props.value;
        }
      }), false, true);
      _$insert(_el$13, _$createComponent(For, {
        get each() {
          return props.options;
        },
        children: option => (() => {
          var _el$14 = _$getNextElement(_tmpl$9);
          _$insert(_el$14, () => option.label);
          _$effect(_p$ => {
            var _v$ = option.disabled,
              _v$2 = option.value === props.value;
            _v$ !== _p$.e && _$setProperty(_el$14, "disabled", _p$.e = _v$);
            _v$2 !== _p$.t && _$setProperty(_el$14, "selected", _p$.t = _v$2);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          _$effect(() => _$setProperty(_el$14, "value", option.value));
          return _el$14;
        })()
      }));
      _$runHydrationEvents();
      return _el$13;
    }
  });
}
function BinaryControl(props) {
  // Snapshot the reset default without rewriting checked state during hydration.
  const defaultChecked = createMemo(() => untrack(() => props.checked));
  return (() => {
    var _el$15 = _$getNextElement(_tmpl$0),
      _el$16 = _el$15.firstChild,
      _el$17 = _el$16.firstChild,
      _el$18 = _el$17.nextSibling,
      [_el$19, _co$3] = _$getNextMarker(_el$18.nextSibling),
      _el$20 = _el$16.nextSibling,
      [_el$21, _co$4] = _$getNextMarker(_el$20.nextSibling);
    _$spread(_el$17, _$mergeProps(() => fieldAttributes(props.id, props.description, props.error), {
      "type": "checkbox",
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
      },
      "onChange": event => {
        props.onCheckedChange?.(event.currentTarget.checked);
        event.currentTarget.checked = props.checked;
      }
    }), false, false);
    _$insert(_el$16, () => props.label, _el$19, _co$3);
    _$insert(_el$15, _$createComponent(Messages, {
      get id() {
        return props.id;
      },
      get description() {
        return props.description;
      },
      get error() {
        return props.error;
      }
    }), _el$21, _co$4);
    _$runHydrationEvents();
    return _el$15;
  })();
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
    props.onValueChange(multiple() ? toggleChoice(props.value, option.value, input.checked) : option.value);
    const group = input.closest('fieldset');
    for (const choice of group.elements) {
      choice.checked = multiple() ? props.value.includes(choice.value) : props.value === choice.value;
    }
  }
  return (() => {
    var _el$22 = _$getNextElement(_tmpl$1),
      _el$23 = _el$22.firstChild,
      _el$24 = _el$23.nextSibling;
    _$insert(_el$23, () => props.legend);
    _$insert(_el$24, _$createComponent(For, {
      get each() {
        return [...optionsByKey().keys()];
      },
      children: key => {
        // A removed choice keeps its last option until the keyed list disposes it.
        const option = createMemo(previous => optionsByKey().get(key) ?? previous);
        // Snapshot the reset default and let Solid skip writes to hydrated inputs.
        const defaultChecked = createMemo(() => untrack(() => checked(option())));
        return (() => {
          var _el$25 = _$getNextElement(_tmpl$10),
            _el$26 = _el$25.firstChild,
            _el$27 = _el$26.nextSibling;
          _el$26.addEventListener("change", event => changed(event, option()));
          _$insert(_el$27, () => option().label);
          _$effect(_p$ => {
            var _v$5 = props.type,
              _v$6 = props.name,
              _v$7 = option().disabled,
              _v$8 = !multiple() && props.required,
              _v$9 = isServer ? undefined : defaultChecked();
            _v$5 !== _p$.e && _$setAttribute(_el$26, "type", _p$.e = _v$5);
            _v$6 !== _p$.t && _$setAttribute(_el$26, "name", _p$.t = _v$6);
            _v$7 !== _p$.a && _$setProperty(_el$26, "disabled", _p$.a = _v$7);
            _v$8 !== _p$.o && _$setProperty(_el$26, "required", _p$.o = _v$8);
            _v$9 !== _p$.i && _$setProperty(_el$26, "defaultChecked", _p$.i = _v$9);
            return _p$;
          }, {
            e: undefined,
            t: undefined,
            a: undefined,
            o: undefined,
            i: undefined
          });
          _$effect(() => _$setProperty(_el$26, "value", option().value));
          _$effect(() => _$setProperty(_el$26, "checked", checked(option())));
          return _el$25;
        })();
      }
    }));
    _$effect(_p$ => {
      var _v$3 = props.segmented ? 'ts-choices ts-segmented' : 'ts-choices',
        _v$4 = props.disabled;
      _v$3 !== _p$.e && _$className(_el$22, _p$.e = _v$3);
      _v$4 !== _p$.t && _$setProperty(_el$22, "disabled", _p$.t = _v$4);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$22;
  })();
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
  return (() => {
    var _el$28 = _$getNextElement(_tmpl$12),
      _el$29 = _el$28.firstChild,
      _el$30 = _el$29.firstChild,
      _el$32 = _el$30.nextSibling,
      [_el$33, _co$5] = _$getNextMarker(_el$32.nextSibling),
      _el$35 = _el$29.nextSibling,
      [_el$36, _co$6] = _$getNextMarker(_el$35.nextSibling),
      _el$34 = _el$36.nextSibling,
      _el$37 = _el$34.nextSibling,
      [_el$38, _co$7] = _$getNextMarker(_el$37.nextSibling);
    _$insert(_el$30, () => props.title);
    _$insert(_el$29, _$createComponent(Show, {
      get when() {
        return props.description;
      },
      get children() {
        var _el$31 = _$getNextElement(_tmpl$11);
        _$insert(_el$31, () => props.description);
        return _el$31;
      }
    }), _el$33, _co$5);
    _$insert(_el$28, () => props.actions, _el$36, _co$6);
    _$insert(_el$34, () => props.children);
    _$insert(_el$28, () => props.alternative, _el$38, _co$7);
    return _el$28;
  })();
}
export function EditorFrame(props) {
  return (() => {
    var _el$39 = _$getNextElement(_tmpl$13),
      _el$41 = _el$39.firstChild,
      [_el$42, _co$8] = _$getNextMarker(_el$41.nextSibling),
      _el$40 = _el$42.nextSibling,
      _el$43 = _el$40.nextSibling,
      [_el$44, _co$9] = _$getNextMarker(_el$43.nextSibling);
    _$insert(_el$39, () => props.actions, _el$42, _co$8);
    _$insert(_el$40, () => props.children);
    _$insert(_el$39, () => props.diagnostics, _el$44, _co$9);
    _$effect(() => _$setAttribute(_el$39, "aria-label", props.label));
    return _el$39;
  })();
}
export { fieldAttributes };
