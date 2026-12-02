// Generated from solid/index.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
import { setProperty as _$setProperty } from "solid-js/web";
import { setAttribute as _$setAttribute } from "solid-js/web";
import { effect as _$effect } from "solid-js/web";
import { getNextMarker as _$getNextMarker } from "solid-js/web";
import { getNextElement as _$getNextElement } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { insert as _$insert } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
var _tmpl$ = /*#__PURE__*/_$template(`<small>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<p>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<section class="ts-card ts-metric"><h2></h2><p class=ts-value><!$><!/><!$><!/></p><!$><!/>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<section class=ts-card><h2></h2><p class=ts-status>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<section class=ts-card><h2></h2><label><!$><!/><progress></progress></label><p>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=ts-table-description>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<section class="ts-card ts-wide"><div class=ts-table-scroll role=region tabindex=0><table><caption><!$><!/><!$><!/></caption><thead><tr></tr></thead><tbody>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<th scope=col>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<tr><td>No records`),
  _tmpl$0 = /*#__PURE__*/_$template(`<tr>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<th scope=row>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<td>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<header class=ts-header><p class=ts-eyebrow></p><h1></h1><!$><!/>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<div class=ts-grid>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<footer>`);
import { createMemo, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { englishAttributes, normalizeDashboard, normalizeDashboardComponent } from '../common/dashboard.js';
import { choice, invalid, language } from '../common/validation.js';
function standaloneCard(Card, props, type) {
  const data = createMemo(() => {
    const component = normalizeDashboardComponent(props.component);
    if (component.type !== type) invalid(TypeError, `Expected ${type} component`, '$.type');
    return component;
  });
  const lang = createMemo(() => props.lang === undefined ? undefined : language(props.lang, '$.lang'));
  return _$createComponent(Card, {
    get data() {
      return data();
    },
    get lang() {
      return lang();
    },
    get sectionLang() {
      return lang();
    }
  });
}
function MetricCard(props) {
  const absentLanguage = createMemo(() => props.data.state === 'value' ? {} : englishAttributes(props.lang));
  return (() => {
    var _el$ = _$getNextElement(_tmpl$3),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$5 = _el$3.firstChild,
      [_el$6, _co$] = _$getNextMarker(_el$5.nextSibling),
      _el$7 = _el$6.nextSibling,
      [_el$8, _co$2] = _$getNextMarker(_el$7.nextSibling),
      _el$0 = _el$3.nextSibling,
      [_el$1, _co$3] = _$getNextMarker(_el$0.nextSibling);
    _$insert(_el$2, () => props.data.title);
    _$insert(_el$3, () => props.data.displayValue, _el$6, _co$);
    _$insert(_el$3, _$createComponent(Show, {
      get when() {
        return _$memo(() => props.data.state === 'value')() && props.data.unit;
      },
      get children() {
        return [' ', (() => {
          var _el$4 = _$getNextElement(_tmpl$);
          _$insert(_el$4, () => props.data.unit);
          return _el$4;
        })()];
      }
    }), _el$8, _co$2);
    _$insert(_el$, _$createComponent(Show, {
      get when() {
        return props.data.description;
      },
      get children() {
        var _el$9 = _$getNextElement(_tmpl$2);
        _$insert(_el$9, () => props.data.description);
        return _el$9;
      }
    }), _el$1, _co$3);
    _$effect(_p$ => {
      var _v$ = props.sectionLang,
        _v$2 = absentLanguage().lang,
        _v$3 = absentLanguage().dir;
      _v$ !== _p$.e && _$setAttribute(_el$, "lang", _p$.e = _v$);
      _v$2 !== _p$.t && _$setAttribute(_el$3, "lang", _p$.t = _v$2);
      _v$3 !== _p$.a && _$setAttribute(_el$3, "dir", _p$.a = _v$3);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$;
  })();
}
function StatusCard(props) {
  return (() => {
    var _el$10 = _$getNextElement(_tmpl$4),
      _el$11 = _el$10.firstChild,
      _el$12 = _el$11.nextSibling;
    _$insert(_el$11, () => props.data.title);
    _$insert(_el$12, () => props.data.label);
    _$effect(_p$ => {
      var _v$4 = props.sectionLang,
        _v$5 = props.data.tone;
      _v$4 !== _p$.e && _$setAttribute(_el$10, "lang", _p$.e = _v$4);
      _v$5 !== _p$.t && _$setAttribute(_el$12, "data-tone", _p$.t = _v$5);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$10;
  })();
}
function ProgressCard(props) {
  const range = () => `${props.data.value} / ${props.data.max}`;
  return (() => {
    var _el$13 = _$getNextElement(_tmpl$5),
      _el$14 = _el$13.firstChild,
      _el$15 = _el$14.nextSibling,
      _el$17 = _el$15.firstChild,
      [_el$18, _co$4] = _$getNextMarker(_el$17.nextSibling),
      _el$16 = _el$18.nextSibling,
      _el$19 = _el$15.nextSibling;
    _$insert(_el$14, () => props.data.title);
    _$insert(_el$15, () => props.data.label, _el$18, _co$4);
    _$insert(_el$16, range);
    _$insert(_el$19, range);
    _$effect(_p$ => {
      var _v$6 = props.sectionLang,
        _v$7 = props.data.max;
      _v$6 !== _p$.e && _$setAttribute(_el$13, "lang", _p$.e = _v$6);
      _v$7 !== _p$.t && _$setAttribute(_el$16, "max", _p$.t = _v$7);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    _$effect(() => _$setProperty(_el$16, "value", props.data.value));
    return _el$13;
  })();
}
function TableCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (() => {
    var _el$20 = _$getNextElement(_tmpl$7),
      _el$21 = _el$20.firstChild,
      _el$22 = _el$21.firstChild,
      _el$23 = _el$22.firstChild,
      _el$25 = _el$23.firstChild,
      [_el$26, _co$5] = _$getNextMarker(_el$25.nextSibling),
      _el$27 = _el$26.nextSibling,
      [_el$28, _co$6] = _$getNextMarker(_el$27.nextSibling),
      _el$29 = _el$23.nextSibling,
      _el$30 = _el$29.firstChild,
      _el$31 = _el$29.nextSibling;
    _$insert(_el$23, () => props.data.title, _el$26, _co$5);
    _$insert(_el$23, _$createComponent(Show, {
      get when() {
        return props.data.description;
      },
      get children() {
        return [' ', (() => {
          var _el$24 = _$getNextElement(_tmpl$6);
          _$insert(_el$24, () => props.data.description);
          return _el$24;
        })()];
      }
    }), _el$28, _co$6);
    _$insert(_el$30, _$createComponent(Index, {
      get each() {
        return props.data.columns;
      },
      children: column => (() => {
        var _el$32 = _$getNextElement(_tmpl$8);
        _$insert(_el$32, column);
        return _el$32;
      })()
    }));
    _$insert(_el$31, _$createComponent(Show, {
      get when() {
        return props.data.rows.length;
      },
      get fallback() {
        return (() => {
          var _el$33 = _$getNextElement(_tmpl$9),
            _el$34 = _el$33.firstChild;
          _$effect(_p$ => {
            var _v$0 = props.data.columns.length,
              _v$1 = english().lang,
              _v$10 = english().dir;
            _v$0 !== _p$.e && _$setAttribute(_el$34, "colspan", _p$.e = _v$0);
            _v$1 !== _p$.t && _$setAttribute(_el$34, "lang", _p$.t = _v$1);
            _v$10 !== _p$.a && _$setAttribute(_el$34, "dir", _p$.a = _v$10);
            return _p$;
          }, {
            e: undefined,
            t: undefined,
            a: undefined
          });
          return _el$33;
        })();
      },
      get children() {
        return _$createComponent(Index, {
          get each() {
            return props.data.rows;
          },
          children: row => (() => {
            var _el$35 = _$getNextElement(_tmpl$0);
            _$insert(_el$35, _$createComponent(Index, {
              get each() {
                return row();
              },
              children: (cell, index) => _$createComponent(Show, {
                get when() {
                  return props.data.rowHeaders && index === 0;
                },
                get fallback() {
                  return (() => {
                    var _el$37 = _$getNextElement(_tmpl$10);
                    _$insert(_el$37, cell);
                    return _el$37;
                  })();
                },
                get children() {
                  var _el$36 = _$getNextElement(_tmpl$1);
                  _$insert(_el$36, cell);
                  return _el$36;
                }
              })
            }));
            return _el$35;
          })()
        });
      }
    }));
    _$effect(_p$ => {
      var _v$8 = props.sectionLang,
        _v$9 = props.data.title;
      _v$8 !== _p$.e && _$setAttribute(_el$20, "lang", _p$.e = _v$8);
      _v$9 !== _p$.t && _$setAttribute(_el$21, "aria-label", _p$.t = _v$9);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$20;
  })();
}
export function Metric(props) {
  return standaloneCard(MetricCard, props, 'metric');
}
export function Status(props) {
  return standaloneCard(StatusCard, props, 'status');
}
export function Progress(props) {
  return standaloneCard(ProgressCard, props, 'progress');
}
export function Table(props) {
  return standaloneCard(TableCard, props, 'table');
}
const cards = {
  metric: MetricCard,
  status: StatusCard,
  progress: ProgressCard,
  table: TableCard
};
export function Dashboard(props) {
  const model = createMemo(() => normalizeDashboard(props.model));
  const english = createMemo(() => englishAttributes(model().lang));
  const tag = createMemo(() => choice(props.as === undefined ? 'main' : props.as, ['main', 'section'], '$.as'));
  return _$createComponent(Dynamic, {
    get component() {
      return tag();
    },
    "class": "ts-page ts-dashboard",
    get lang() {
      return model().lang;
    },
    get dir() {
      return model().dir;
    },
    get ["aria-label"]() {
      return _$memo(() => tag() === 'section')() ? model().title : undefined;
    },
    get ["data-theme"]() {
      return model().theme;
    },
    get ["data-mode"]() {
      return model().mode;
    },
    get ["data-density"]() {
      return model().density;
    },
    get children() {
      return [(() => {
        var _el$38 = _$getNextElement(_tmpl$11),
          _el$39 = _el$38.firstChild,
          _el$40 = _el$39.nextSibling,
          _el$42 = _el$40.nextSibling,
          [_el$43, _co$7] = _$getNextMarker(_el$42.nextSibling);
        _$insert(_el$39, () => model().category);
        _$insert(_el$40, () => model().title);
        _$insert(_el$38, _$createComponent(Show, {
          get when() {
            return model().subtitle;
          },
          get children() {
            var _el$41 = _$getNextElement(_tmpl$2);
            _$insert(_el$41, () => model().subtitle);
            return _el$41;
          }
        }), _el$43, _co$7);
        _$effect(_p$ => {
          var _v$11 = model().defaultCategory ? english().lang : undefined,
            _v$12 = model().defaultCategory ? english().dir : undefined;
          _v$11 !== _p$.e && _$setAttribute(_el$39, "lang", _p$.e = _v$11);
          _v$12 !== _p$.t && _$setAttribute(_el$39, "dir", _p$.t = _v$12);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$38;
      })(), (() => {
        var _el$44 = _$getNextElement(_tmpl$12);
        _$insert(_el$44, _$createComponent(Index, {
          get each() {
            return model().components;
          },
          children: component => _$createComponent(Dynamic, {
            get component() {
              return cards[component().type];
            },
            get data() {
              return component();
            },
            get lang() {
              return model().lang;
            }
          })
        }));
        return _el$44;
      })(), (() => {
        var _el$45 = _$getNextElement(_tmpl$13);
        _$insert(_el$45, () => model().footer);
        _$effect(_p$ => {
          var _v$13 = model().defaultFooter ? english().lang : undefined,
            _v$14 = model().defaultFooter ? english().dir : undefined;
          _v$13 !== _p$.e && _$setAttribute(_el$45, "lang", _p$.e = _v$13);
          _v$14 !== _p$.t && _$setAttribute(_el$45, "dir", _p$.t = _v$14);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$45;
      })()];
    }
  });
}
