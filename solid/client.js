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
  _tmpl$11 = /*#__PURE__*/_$template(`<section class="ts-card ts-wide"><h2></h2><!$><!/>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<aside class="ts-card ts-callout ts-wide"><h2></h2><p>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<p>No metadata`),
  _tmpl$14 = /*#__PURE__*/_$template(`<section class="ts-card ts-wide"><h2></h2><dl class=ts-metadata></dl><!$><!/>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<div><dt></dt><dd>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<section class="ts-card ts-wide ts-table-group"><h2></h2><!$><!/><!$><!/>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<p>No groups`),
  _tmpl$18 = /*#__PURE__*/_$template(`<ol class=ts-recommendations>`),
  _tmpl$19 = /*#__PURE__*/_$template(`<p>No recommendations supplied`),
  _tmpl$20 = /*#__PURE__*/_$template(`<p><strong>Rationale:</strong> <!$><!/>`),
  _tmpl$21 = /*#__PURE__*/_$template(`<div><dt>Owner</dt><dd>`),
  _tmpl$22 = /*#__PURE__*/_$template(`<div><dt>Status</dt><dd>`),
  _tmpl$23 = /*#__PURE__*/_$template(`<dl class=ts-metadata><!$><!/><!$><!/>`),
  _tmpl$24 = /*#__PURE__*/_$template(`<li><h3></h3><p></p><!$><!/><!$><!/>`),
  _tmpl$25 = /*#__PURE__*/_$template(`<header class=ts-header><p class=ts-eyebrow></p><h1></h1><!$><!/>`),
  _tmpl$26 = /*#__PURE__*/_$template(`<div class=ts-grid>`),
  _tmpl$27 = /*#__PURE__*/_$template(`<footer>`);
import { createMemo, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { englishAttributes, normalizeDashboard, normalizeDashboardComponent } from '../common/dashboard.js';
import { normalizeReport, normalizeReportComponent } from '../common/report.js';
import { choice, invalid, language } from '../common/validation.js';
function standaloneCard(Card, props, type, normalizeComponent = normalizeDashboardComponent) {
  const data = createMemo(() => {
    const component = normalizeComponent(props.component);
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
function SectionCard(props) {
  return (() => {
    var _el$38 = _$getNextElement(_tmpl$11),
      _el$39 = _el$38.firstChild,
      _el$40 = _el$39.nextSibling,
      [_el$41, _co$7] = _$getNextMarker(_el$40.nextSibling);
    _$insert(_el$39, () => props.data.title);
    _$insert(_el$38, _$createComponent(Index, {
      get each() {
        return props.data.paragraphs;
      },
      children: paragraph => (() => {
        var _el$42 = _$getNextElement(_tmpl$2);
        _$insert(_el$42, paragraph);
        return _el$42;
      })()
    }), _el$41, _co$7);
    _$effect(() => _$setAttribute(_el$38, "lang", props.sectionLang));
    return _el$38;
  })();
}
function CalloutCard(props) {
  return (() => {
    var _el$43 = _$getNextElement(_tmpl$12),
      _el$44 = _el$43.firstChild,
      _el$45 = _el$44.nextSibling;
    _$insert(_el$44, () => props.data.title);
    _$insert(_el$45, () => props.data.text);
    _$effect(() => _$setAttribute(_el$43, "lang", props.sectionLang));
    return _el$43;
  })();
}
function MetadataCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (() => {
    var _el$46 = _$getNextElement(_tmpl$14),
      _el$47 = _el$46.firstChild,
      _el$48 = _el$47.nextSibling,
      _el$50 = _el$48.nextSibling,
      [_el$51, _co$8] = _$getNextMarker(_el$50.nextSibling);
    _$insert(_el$47, () => props.data.title);
    _$insert(_el$48, _$createComponent(Index, {
      get each() {
        return props.data.entries;
      },
      children: entry => (() => {
        var _el$52 = _$getNextElement(_tmpl$15),
          _el$53 = _el$52.firstChild,
          _el$54 = _el$53.nextSibling;
        _$insert(_el$53, () => entry().label);
        _$insert(_el$54, () => entry().value);
        return _el$52;
      })()
    }));
    _$insert(_el$46, _$createComponent(Show, {
      get when() {
        return !props.data.entries.length;
      },
      get children() {
        var _el$49 = _$getNextElement(_tmpl$13);
        _$effect(_p$ => {
          var _v$11 = english().lang,
            _v$12 = english().dir;
          _v$11 !== _p$.e && _$setAttribute(_el$49, "lang", _p$.e = _v$11);
          _v$12 !== _p$.t && _$setAttribute(_el$49, "dir", _p$.t = _v$12);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$49;
      }
    }), _el$51, _co$8);
    _$effect(() => _$setAttribute(_el$46, "lang", props.sectionLang));
    return _el$46;
  })();
}
function GroupedTableCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (() => {
    var _el$55 = _$getNextElement(_tmpl$16),
      _el$56 = _el$55.firstChild,
      _el$58 = _el$56.nextSibling,
      [_el$59, _co$9] = _$getNextMarker(_el$58.nextSibling),
      _el$60 = _el$59.nextSibling,
      [_el$61, _co$0] = _$getNextMarker(_el$60.nextSibling);
    _$insert(_el$56, () => props.data.title);
    _$insert(_el$55, _$createComponent(Show, {
      get when() {
        return props.data.description;
      },
      get children() {
        var _el$57 = _$getNextElement(_tmpl$2);
        _$insert(_el$57, () => props.data.description);
        return _el$57;
      }
    }), _el$59, _co$9);
    _$insert(_el$55, _$createComponent(Show, {
      get when() {
        return props.data.groups.length;
      },
      get fallback() {
        return (() => {
          var _el$62 = _$getNextElement(_tmpl$17);
          _$effect(_p$ => {
            var _v$13 = english().lang,
              _v$14 = english().dir;
            _v$13 !== _p$.e && _$setAttribute(_el$62, "lang", _p$.e = _v$13);
            _v$14 !== _p$.t && _$setAttribute(_el$62, "dir", _p$.t = _v$14);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          return _el$62;
        })();
      },
      get children() {
        return _$createComponent(Index, {
          get each() {
            return props.data.groups;
          },
          children: group => _$createComponent(TableCard, {
            get data() {
              return group();
            },
            get lang() {
              return props.lang;
            }
          })
        });
      }
    }), _el$61, _co$0);
    _$effect(() => _$setAttribute(_el$55, "lang", props.sectionLang));
    return _el$55;
  })();
}
function RecommendationsCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (() => {
    var _el$63 = _$getNextElement(_tmpl$11),
      _el$64 = _el$63.firstChild,
      _el$66 = _el$64.nextSibling,
      [_el$67, _co$1] = _$getNextMarker(_el$66.nextSibling);
    _$insert(_el$64, () => props.data.title);
    _$insert(_el$63, _$createComponent(Show, {
      get when() {
        return props.data.items.length;
      },
      get fallback() {
        return (() => {
          var _el$68 = _$getNextElement(_tmpl$19);
          _$effect(_p$ => {
            var _v$15 = english().lang,
              _v$16 = english().dir;
            _v$15 !== _p$.e && _$setAttribute(_el$68, "lang", _p$.e = _v$15);
            _v$16 !== _p$.t && _$setAttribute(_el$68, "dir", _p$.t = _v$16);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          return _el$68;
        })();
      },
      get children() {
        var _el$65 = _$getNextElement(_tmpl$18);
        _$insert(_el$65, _$createComponent(Index, {
          get each() {
            return props.data.items;
          },
          children: item => (() => {
            var _el$69 = _$getNextElement(_tmpl$24),
              _el$70 = _el$69.firstChild,
              _el$71 = _el$70.nextSibling,
              _el$88 = _el$71.nextSibling,
              [_el$89, _co$13] = _$getNextMarker(_el$88.nextSibling),
              _el$90 = _el$89.nextSibling,
              [_el$91, _co$14] = _$getNextMarker(_el$90.nextSibling);
            _$insert(_el$70, () => item().title);
            _$insert(_el$71, () => item().action);
            _$insert(_el$69, _$createComponent(Show, {
              get when() {
                return item().rationale;
              },
              get children() {
                var _el$72 = _$getNextElement(_tmpl$20),
                  _el$73 = _el$72.firstChild,
                  _el$74 = _el$73.nextSibling,
                  _el$75 = _el$74.nextSibling,
                  [_el$76, _co$10] = _$getNextMarker(_el$75.nextSibling);
                _$insert(_el$72, () => item().rationale, _el$76, _co$10);
                _$effect(_p$ => {
                  var _v$17 = english().lang,
                    _v$18 = english().dir;
                  _v$17 !== _p$.e && _$setAttribute(_el$73, "lang", _p$.e = _v$17);
                  _v$18 !== _p$.t && _$setAttribute(_el$73, "dir", _p$.t = _v$18);
                  return _p$;
                }, {
                  e: undefined,
                  t: undefined
                });
                return _el$72;
              }
            }), _el$89, _co$13);
            _$insert(_el$69, _$createComponent(Show, {
              get when() {
                return item().owner || item().status;
              },
              get children() {
                var _el$77 = _$getNextElement(_tmpl$23),
                  _el$84 = _el$77.firstChild,
                  [_el$85, _co$11] = _$getNextMarker(_el$84.nextSibling),
                  _el$86 = _el$85.nextSibling,
                  [_el$87, _co$12] = _$getNextMarker(_el$86.nextSibling);
                _$insert(_el$77, _$createComponent(Show, {
                  get when() {
                    return item().owner;
                  },
                  get children() {
                    var _el$78 = _$getNextElement(_tmpl$21),
                      _el$79 = _el$78.firstChild,
                      _el$80 = _el$79.nextSibling;
                    _$insert(_el$80, () => item().owner);
                    _$effect(_p$ => {
                      var _v$19 = english().lang,
                        _v$20 = english().dir;
                      _v$19 !== _p$.e && _$setAttribute(_el$79, "lang", _p$.e = _v$19);
                      _v$20 !== _p$.t && _$setAttribute(_el$79, "dir", _p$.t = _v$20);
                      return _p$;
                    }, {
                      e: undefined,
                      t: undefined
                    });
                    return _el$78;
                  }
                }), _el$85, _co$11);
                _$insert(_el$77, _$createComponent(Show, {
                  get when() {
                    return item().status;
                  },
                  get children() {
                    var _el$81 = _$getNextElement(_tmpl$22),
                      _el$82 = _el$81.firstChild,
                      _el$83 = _el$82.nextSibling;
                    _$insert(_el$83, () => item().status);
                    _$effect(_p$ => {
                      var _v$21 = english().lang,
                        _v$22 = english().dir;
                      _v$21 !== _p$.e && _$setAttribute(_el$82, "lang", _p$.e = _v$21);
                      _v$22 !== _p$.t && _$setAttribute(_el$82, "dir", _p$.t = _v$22);
                      return _p$;
                    }, {
                      e: undefined,
                      t: undefined
                    });
                    return _el$81;
                  }
                }), _el$87, _co$12);
                return _el$77;
              }
            }), _el$91, _co$14);
            return _el$69;
          })()
        }));
        return _el$65;
      }
    }), _el$67, _co$1);
    _$effect(() => _$setAttribute(_el$63, "lang", props.sectionLang));
    return _el$63;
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
export function Section(props) {
  return standaloneCard(SectionCard, props, 'section', normalizeReportComponent);
}
export function Callout(props) {
  return standaloneCard(CalloutCard, props, 'callout', normalizeReportComponent);
}
export function Metadata(props) {
  return standaloneCard(MetadataCard, props, 'metadata', normalizeReportComponent);
}
export function GroupedTable(props) {
  return standaloneCard(GroupedTableCard, props, 'grouped-table', normalizeReportComponent);
}
export function Recommendations(props) {
  return standaloneCard(RecommendationsCard, props, 'recommendations', normalizeReportComponent);
}
const cards = {
  metric: MetricCard,
  status: StatusCard,
  progress: ProgressCard,
  table: TableCard,
  section: SectionCard,
  callout: CalloutCard,
  metadata: MetadataCard,
  'grouped-table': GroupedTableCard,
  recommendations: RecommendationsCard
};
function Presentation(props) {
  const model = () => props.model;
  const english = createMemo(() => englishAttributes(model().lang));
  const tag = createMemo(() => choice(props.as === undefined ? 'main' : props.as, ['main', 'section'], '$.as'));
  return _$createComponent(Dynamic, {
    get component() {
      return tag();
    },
    get ["class"]() {
      return `ts-page ts-${model().kind}`;
    },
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
        var _el$92 = _$getNextElement(_tmpl$25),
          _el$93 = _el$92.firstChild,
          _el$94 = _el$93.nextSibling,
          _el$96 = _el$94.nextSibling,
          [_el$97, _co$15] = _$getNextMarker(_el$96.nextSibling);
        _$insert(_el$93, () => model().category);
        _$insert(_el$94, () => model().title);
        _$insert(_el$92, _$createComponent(Show, {
          get when() {
            return model().subtitle;
          },
          get children() {
            var _el$95 = _$getNextElement(_tmpl$2);
            _$insert(_el$95, () => model().subtitle);
            return _el$95;
          }
        }), _el$97, _co$15);
        _$effect(_p$ => {
          var _v$23 = model().defaultCategory ? english().lang : undefined,
            _v$24 = model().defaultCategory ? english().dir : undefined;
          _v$23 !== _p$.e && _$setAttribute(_el$93, "lang", _p$.e = _v$23);
          _v$24 !== _p$.t && _$setAttribute(_el$93, "dir", _p$.t = _v$24);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$92;
      })(), (() => {
        var _el$98 = _$getNextElement(_tmpl$26);
        _$insert(_el$98, _$createComponent(Index, {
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
        return _el$98;
      })(), (() => {
        var _el$99 = _$getNextElement(_tmpl$27);
        _$insert(_el$99, () => model().footer);
        _$effect(_p$ => {
          var _v$25 = model().defaultFooter ? english().lang : undefined,
            _v$26 = model().defaultFooter ? english().dir : undefined;
          _v$25 !== _p$.e && _$setAttribute(_el$99, "lang", _p$.e = _v$25);
          _v$26 !== _p$.t && _$setAttribute(_el$99, "dir", _p$.t = _v$26);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$99;
      })()];
    }
  });
}
export function Dashboard(props) {
  const model = createMemo(() => normalizeDashboard(props.model));
  return _$createComponent(Presentation, {
    get model() {
      return model();
    },
    get as() {
      return props.as;
    }
  });
}
export function Report(props) {
  const model = createMemo(() => normalizeReport(props.model));
  return _$createComponent(Presentation, {
    get model() {
      return model();
    },
    get as() {
      return props.as;
    }
  });
}
