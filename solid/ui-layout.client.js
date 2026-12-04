// Generated from solid/ui-layout.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
import { delegateEvents as _$delegateEvents } from "solid-js/web";
import { setProperty as _$setProperty } from "solid-js/web";
import { style as _$style } from "solid-js/web";
import { setAttribute as _$setAttribute } from "solid-js/web";
import { effect as _$effect } from "solid-js/web";
import { runHydrationEvents as _$runHydrationEvents } from "solid-js/web";
import { getNextMarker as _$getNextMarker } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { getNextElement as _$getNextElement } from "solid-js/web";
import { insert as _$insert } from "solid-js/web";
import { spread as _$spread } from "solid-js/web";
import { mergeProps as _$mergeProps } from "solid-js/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div class=ts-app-rail>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class="ts-scope ts-app-shell"><!$><!/><div class=ts-app-content>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<p>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=ts-page-header-actions>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<header class=ts-page-header><div class=ts-page-header-copy><!$><!/><!$><!/></div><!$><!/>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<footer class=ts-page-footer>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<ul>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<li><a>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div class=ts-navigation-group><p class=ts-navigation-group-title></p><!$><!/>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<nav class=ts-navigation>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<nav class=ts-breadcrumbs><ol>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<a>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<li>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<div class=ts-stack>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<div class=ts-cluster>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<div class=ts-layout-grid>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<div class=ts-split-secondary>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<div class=ts-split-pane><div class=ts-split-primary></div><!$><!/><!$><!/>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<label class=ts-split-resize><span></span><input type=range>`),
  _tmpl$19 = /*#__PURE__*/_$template(`<div class=ts-toolbar>`),
  _tmpl$20 = /*#__PURE__*/_$template(`<details class=ts-disclosure><summary></summary><!$><!/>`),
  _tmpl$21 = /*#__PURE__*/_$template(`<hr class=ts-separator>`);
import { children as resolveChildren, createMemo, For, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { currentLink, hasSlot, layoutHref, navigationKeys, shellAttributes, splitResize } from '../common/ui-layout.js';
import { choice, metricHeadingTag } from '../common/validation.js';
export function AppShell(props) {
  const attributes = createMemo(() => shellAttributes(props));
  const rail = resolveChildren(() => props.rail);
  return (() => {
    var _el$ = _$getNextElement(_tmpl$2),
      _el$4 = _el$.firstChild,
      [_el$5, _co$] = _$getNextMarker(_el$4.nextSibling),
      _el$3 = _el$5.nextSibling;
    _$spread(_el$, _$mergeProps(attributes), false, true);
    _$insert(_el$, _$createComponent(Show, {
      get when() {
        return hasSlot(rail());
      },
      get children() {
        var _el$2 = _$getNextElement(_tmpl$);
        _$insert(_el$2, rail);
        return _el$2;
      }
    }), _el$5, _co$);
    _$insert(_el$3, () => props.children);
    _$runHydrationEvents();
    return _el$;
  })();
}
export function PageLayout(props) {
  const tag = createMemo(() => choice(props.as === undefined ? 'main' : props.as, ['main', 'section', 'div'], '$.as'));
  return _$createComponent(Dynamic, {
    get component() {
      return tag();
    },
    "class": "ts-page-layout",
    get ["aria-label"]() {
      return props.label;
    },
    get children() {
      return props.children;
    }
  });
}
export function PageHeader(props) {
  const heading = createMemo(() => metricHeadingTag(props.headingLevel === undefined ? 1 : props.headingLevel));
  const actions = resolveChildren(() => props.actions);
  return (() => {
    var _el$6 = _$getNextElement(_tmpl$5),
      _el$7 = _el$6.firstChild,
      _el$9 = _el$7.firstChild,
      [_el$0, _co$2] = _$getNextMarker(_el$9.nextSibling),
      _el$1 = _el$0.nextSibling,
      [_el$10, _co$3] = _$getNextMarker(_el$1.nextSibling),
      _el$12 = _el$7.nextSibling,
      [_el$13, _co$4] = _$getNextMarker(_el$12.nextSibling);
    _$insert(_el$7, _$createComponent(Dynamic, {
      get component() {
        return heading();
      },
      get children() {
        return props.title;
      }
    }), _el$0, _co$2);
    _$insert(_el$7, _$createComponent(Show, {
      get when() {
        return props.description;
      },
      get children() {
        var _el$8 = _$getNextElement(_tmpl$3);
        _$insert(_el$8, () => props.description);
        return _el$8;
      }
    }), _el$10, _co$3);
    _$insert(_el$6, _$createComponent(Show, {
      get when() {
        return hasSlot(actions());
      },
      get children() {
        var _el$11 = _$getNextElement(_tmpl$4);
        _$insert(_el$11, actions);
        return _el$11;
      }
    }), _el$13, _co$4);
    return _el$6;
  })();
}
export function PageFooter(props) {
  return (() => {
    var _el$14 = _$getNextElement(_tmpl$6);
    _$insert(_el$14, () => props.children);
    return _el$14;
  })();
}
function keyedNavigation(items, identify) {
  return createMemo(() => new Map(navigationKeys(items() ?? [], identify).map(entry => [entry.key, entry])));
}
function NavigationList(props) {
  const entries = keyedNavigation(() => props.items, item => layoutHref(item.href));
  return (() => {
    var _el$15 = _$getNextElement(_tmpl$7);
    _$insert(_el$15, _$createComponent(For, {
      get each() {
        return [...entries().keys()];
      },
      children: key => {
        const entry = createMemo(previous => entries().get(key) ?? previous);
        return (() => {
          var _el$16 = _$getNextElement(_tmpl$8),
            _el$17 = _el$16.firstChild;
          _$insert(_el$17, () => entry().item.label);
          _$effect(_p$ => {
            var _v$ = entry().identity,
              _v$2 = currentLink(entry().item.current);
            _v$ !== _p$.e && _$setAttribute(_el$17, "href", _p$.e = _v$);
            _v$2 !== _p$.t && _$setAttribute(_el$17, "aria-current", _p$.t = _v$2);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          return _el$16;
        })();
      }
    }));
    _$effect(() => _$setAttribute(_el$15, "aria-label", props.label));
    return _el$15;
  })();
}
function NavigationGroups(props) {
  const entries = keyedNavigation(() => props.groups, group => group.label);
  return _$createComponent(For, {
    get each() {
      return [...entries().keys()];
    },
    children: key => {
      const entry = createMemo(previous => entries().get(key) ?? previous);
      return (() => {
        var _el$18 = _$getNextElement(_tmpl$9),
          _el$19 = _el$18.firstChild,
          _el$20 = _el$19.nextSibling,
          [_el$21, _co$5] = _$getNextMarker(_el$20.nextSibling);
        _$insert(_el$19, () => entry().identity);
        _$insert(_el$18, _$createComponent(NavigationList, {
          get items() {
            return entry().item.items;
          },
          get label() {
            return entry().identity;
          }
        }), _el$21, _co$5);
        return _el$18;
      })();
    }
  });
}
export function Navigation(props) {
  const variant = createMemo(() => choice(props.variant === undefined ? 'inline' : props.variant, ['inline', 'rail'], '$.variant'));
  return (() => {
    var _el$22 = _$getNextElement(_tmpl$0);
    _$insert(_el$22, _$createComponent(Show, {
      get when() {
        return props.groups;
      },
      get fallback() {
        return _$createComponent(NavigationList, {
          get items() {
            return props.items;
          }
        });
      },
      get children() {
        return _$createComponent(NavigationGroups, {
          get groups() {
            return props.groups;
          }
        });
      }
    }));
    _$effect(_p$ => {
      var _v$3 = props.label,
        _v$4 = variant();
      _v$3 !== _p$.e && _$setAttribute(_el$22, "aria-label", _p$.e = _v$3);
      _v$4 !== _p$.t && _$setAttribute(_el$22, "data-variant", _p$.t = _v$4);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$22;
  })();
}
export function Breadcrumbs(props) {
  return (() => {
    var _el$23 = _$getNextElement(_tmpl$1),
      _el$24 = _el$23.firstChild;
    _$insert(_el$24, _$createComponent(Index, {
      get each() {
        return props.items;
      },
      children: item => (() => {
        var _el$25 = _$getNextElement(_tmpl$11);
        _$insert(_el$25, _$createComponent(Show, {
          get when() {
            return item().href !== undefined;
          },
          get fallback() {
            return (() => {
              var _el$27 = _$getNextElement(_tmpl$12);
              _$insert(_el$27, () => item().label);
              _$effect(() => _$setAttribute(_el$27, "aria-current", currentLink(item().current)));
              return _el$27;
            })();
          },
          get children() {
            var _el$26 = _$getNextElement(_tmpl$10);
            _$insert(_el$26, () => item().label);
            _$effect(_p$ => {
              var _v$5 = layoutHref(item().href),
                _v$6 = currentLink(item().current);
              _v$5 !== _p$.e && _$setAttribute(_el$26, "href", _p$.e = _v$5);
              _v$6 !== _p$.t && _$setAttribute(_el$26, "aria-current", _p$.t = _v$6);
              return _p$;
            }, {
              e: undefined,
              t: undefined
            });
            return _el$26;
          }
        }));
        return _el$25;
      })()
    }));
    _$effect(() => _$setAttribute(_el$23, "aria-label", props.label === undefined ? 'Breadcrumbs' : props.label));
    return _el$23;
  })();
}
export function Stack(props) {
  return (() => {
    var _el$28 = _$getNextElement(_tmpl$13);
    _$insert(_el$28, () => props.children);
    return _el$28;
  })();
}
export function Cluster(props) {
  return (() => {
    var _el$29 = _$getNextElement(_tmpl$14);
    _$insert(_el$29, () => props.children);
    return _el$29;
  })();
}
export function Grid(props) {
  const columns = createMemo(() => choice(props.columns === undefined ? 2 : props.columns, [1, 2, 3, 4], '$.columns'));
  return (() => {
    var _el$30 = _$getNextElement(_tmpl$15);
    _$insert(_el$30, () => props.children);
    _$effect(() => _$setAttribute(_el$30, "data-columns", columns()));
    return _el$30;
  })();
}
export function SplitPane(props) {
  const direction = createMemo(() => choice(props.orientation === undefined ? 'horizontal' : props.orientation, ['horizontal', 'vertical'], '$.orientation'));
  const secondary = resolveChildren(() => props.secondary);
  const hasSecondary = () => hasSlot(secondary());
  const sizing = createMemo(() => hasSecondary() ? splitResize(props.resize) : undefined);
  const style = () => {
    const size = sizing();
    return size ? {
      '--ts-split-primary': `${size.value}fr`,
      '--ts-split-secondary': `${100 - size.value}fr`
    } : undefined;
  };
  function resizeInput(event) {
    const input = event.currentTarget;
    sizing()?.onChange(input.valueAsNumber);
    // The native thumb moves before the host accepts the new controlled value.
    const committed = sizing();
    if (committed && input.valueAsNumber !== committed.value) input.valueAsNumber = committed.value;
  }
  return (() => {
    var _el$31 = _$getNextElement(_tmpl$17),
      _el$32 = _el$31.firstChild,
      _el$34 = _el$32.nextSibling,
      [_el$35, _co$6] = _$getNextMarker(_el$34.nextSibling),
      _el$36 = _el$35.nextSibling,
      [_el$37, _co$7] = _$getNextMarker(_el$36.nextSibling);
    _$insert(_el$32, () => props.children);
    _$insert(_el$31, _$createComponent(Show, {
      get when() {
        return hasSecondary();
      },
      get children() {
        var _el$33 = _$getNextElement(_tmpl$16);
        _$insert(_el$33, secondary);
        return _el$33;
      }
    }), _el$35, _co$6);
    _$insert(_el$31, _$createComponent(Show, {
      get when() {
        return sizing();
      },
      children: size => (() => {
        var _el$38 = _$getNextElement(_tmpl$18),
          _el$39 = _el$38.firstChild,
          _el$40 = _el$39.nextSibling;
        _$insert(_el$39, () => size().label);
        _el$40.$$input = resizeInput;
        _$effect(_p$ => {
          var _v$0 = size().min,
            _v$1 = size().max;
          _v$0 !== _p$.e && _$setAttribute(_el$40, "min", _p$.e = _v$0);
          _v$1 !== _p$.t && _$setAttribute(_el$40, "max", _p$.t = _v$1);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        _$effect(() => _$setProperty(_el$40, "value", size().value));
        _$runHydrationEvents();
        return _el$38;
      })()
    }), _el$37, _co$7);
    _$effect(_p$ => {
      var _v$7 = direction(),
        _v$8 = hasSecondary() ? 'present' : undefined,
        _v$9 = style();
      _v$7 !== _p$.e && _$setAttribute(_el$31, "data-orientation", _p$.e = _v$7);
      _v$8 !== _p$.t && _$setAttribute(_el$31, "data-secondary", _p$.t = _v$8);
      _p$.a = _$style(_el$31, _v$9, _p$.a);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$31;
  })();
}
export function Toolbar(props) {
  return (() => {
    var _el$41 = _$getNextElement(_tmpl$19);
    _$insert(_el$41, () => props.children);
    _$effect(_p$ => {
      var _v$10 = props.label === undefined ? undefined : 'group',
        _v$11 = props.label;
      _v$10 !== _p$.e && _$setAttribute(_el$41, "role", _p$.e = _v$10);
      _v$11 !== _p$.t && _$setAttribute(_el$41, "aria-label", _p$.t = _v$11);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$41;
  })();
}
export function Disclosure(props) {
  return (() => {
    var _el$42 = _$getNextElement(_tmpl$20),
      _el$43 = _el$42.firstChild,
      _el$44 = _el$43.nextSibling,
      [_el$45, _co$8] = _$getNextMarker(_el$44.nextSibling);
    _$insert(_el$43, () => props.summary);
    _$insert(_el$42, () => props.children, _el$45, _co$8);
    _$effect(() => _$setProperty(_el$42, "open", props.open));
    return _el$42;
  })();
}
export function Separator() {
  return _$getNextElement(_tmpl$21);
}
_$delegateEvents(["input"]);
