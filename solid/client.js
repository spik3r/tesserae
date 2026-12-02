// Generated from solid/index.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
import { setProperty as _$setProperty } from "solid-js/web";
import { setAttribute as _$setAttribute } from "solid-js/web";
import { effect as _$effect } from "solid-js/web";
import { getNextMarker as _$getNextMarker } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { getNextElement as _$getNextElement } from "solid-js/web";
import { insert as _$insert } from "solid-js/web";
import { mergeProps as _$mergeProps } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
var _tmpl$ = /*#__PURE__*/_$template(`<h2>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<small>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<p>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<section class="ts-card ts-metric"><!$><!/><p class=ts-value><!$><!/><!$><!/></p><!$><!/>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<section class=ts-card><!$><!/><p class=ts-status>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<section class=ts-card><!$><!/><label><!$><!/><progress></progress></label><p>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<span class=ts-table-description>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<section class="ts-card ts-wide"><div class=ts-table-scroll role=region tabindex=0><table><caption><!$><!/><!$><!/></caption><thead><tr></tr></thead><tbody>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<th scope=col>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<tr><td>No records`),
  _tmpl$1 = /*#__PURE__*/_$template(`<tr>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<th scope=row>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<td>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<section class="ts-card ts-wide"><!$><!/><!$><!/>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<aside class="ts-card ts-callout ts-wide"><!$><!/><p>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<p>No metadata`),
  _tmpl$15 = /*#__PURE__*/_$template(`<section class="ts-card ts-wide"><!$><!/><dl class=ts-metadata></dl><!$><!/>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<div><dt></dt><dd>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<section class="ts-card ts-wide ts-table-group"><!$><!/><!$><!/><!$><!/>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<p>No groups`),
  _tmpl$19 = /*#__PURE__*/_$template(`<ol class=ts-recommendations>`),
  _tmpl$20 = /*#__PURE__*/_$template(`<p>No recommendations supplied`),
  _tmpl$21 = /*#__PURE__*/_$template(`<p><strong>Rationale:</strong> <!$><!/>`),
  _tmpl$22 = /*#__PURE__*/_$template(`<div><dt>Owner</dt><dd>`),
  _tmpl$23 = /*#__PURE__*/_$template(`<div><dt>Status</dt><dd>`),
  _tmpl$24 = /*#__PURE__*/_$template(`<dl class=ts-metadata><!$><!/><!$><!/>`),
  _tmpl$25 = /*#__PURE__*/_$template(`<li><!$><!/><p></p><!$><!/><!$><!/>`),
  _tmpl$26 = /*#__PURE__*/_$template(`<h3>`),
  _tmpl$27 = /*#__PURE__*/_$template(`<header class=ts-header><p class=ts-eyebrow></p><!$><!/><!$><!/>`),
  _tmpl$28 = /*#__PURE__*/_$template(`<div class=ts-grid>`),
  _tmpl$29 = /*#__PURE__*/_$template(`<footer>`),
  _tmpl$30 = /*#__PURE__*/_$template(`<h1>`);
import { createMemo, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { englishAttributes, normalizeDashboard, normalizeDashboardComponent } from '../common/dashboard.js';
import { normalizeReport, normalizeReportComponent } from '../common/report.js';
import { choice, invalid, language, metricHeadingTag, pageHeadingTags } from '../common/validation.js';
function standaloneCard(Card, props, type, normalizeComponent = normalizeDashboardComponent, headingTag) {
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
    },
    get headingTag() {
      return headingTag?.();
    }
  });
}
function CardHeading(props) {
  const tag = () => props.standaloneTag ?? props.headings?.card ?? 'h2';
  return _$createComponent(Show, {
    get when() {
      return tag() !== 'h2';
    },
    get fallback() {
      return (() => {
        var _el$ = _$getNextElement(_tmpl$);
        _$insert(_el$, () => props.title);
        return _el$;
      })();
    },
    get children() {
      return _$createComponent(Dynamic, _$mergeProps({
        get component() {
          return tag();
        }
      }, () => props.headings ? {
        class: 'ts-card-heading'
      } : {}, {
        get children() {
          return props.title;
        }
      }));
    }
  });
}
function MetricCard(props) {
  const absentLanguage = createMemo(() => props.data.state === 'value' ? {} : englishAttributes(props.lang));
  return (() => {
    var _el$2 = _$getNextElement(_tmpl$4),
      _el$0 = _el$2.firstChild,
      [_el$1, _co$3] = _$getNextMarker(_el$0.nextSibling),
      _el$3 = _el$1.nextSibling,
      _el$5 = _el$3.firstChild,
      [_el$6, _co$] = _$getNextMarker(_el$5.nextSibling),
      _el$7 = _el$6.nextSibling,
      [_el$8, _co$2] = _$getNextMarker(_el$7.nextSibling),
      _el$10 = _el$3.nextSibling,
      [_el$11, _co$4] = _$getNextMarker(_el$10.nextSibling);
    _$insert(_el$2, _$createComponent(CardHeading, {
      get title() {
        return props.data.title;
      },
      get headings() {
        return props.headings;
      },
      get standaloneTag() {
        return props.headingTag;
      }
    }), _el$1, _co$3);
    _$insert(_el$3, () => props.data.displayValue, _el$6, _co$);
    _$insert(_el$3, _$createComponent(Show, {
      get when() {
        return _$memo(() => props.data.state === 'value')() && props.data.unit;
      },
      get children() {
        return [' ', (() => {
          var _el$4 = _$getNextElement(_tmpl$2);
          _$insert(_el$4, () => props.data.unit);
          return _el$4;
        })()];
      }
    }), _el$8, _co$2);
    _$insert(_el$2, _$createComponent(Show, {
      get when() {
        return props.data.description;
      },
      get children() {
        var _el$9 = _$getNextElement(_tmpl$3);
        _$insert(_el$9, () => props.data.description);
        return _el$9;
      }
    }), _el$11, _co$4);
    _$effect(_p$ => {
      var _v$ = props.sectionLang,
        _v$2 = absentLanguage().lang,
        _v$3 = absentLanguage().dir;
      _v$ !== _p$.e && _$setAttribute(_el$2, "lang", _p$.e = _v$);
      _v$2 !== _p$.t && _$setAttribute(_el$3, "lang", _p$.t = _v$2);
      _v$3 !== _p$.a && _$setAttribute(_el$3, "dir", _p$.a = _v$3);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$2;
  })();
}
function StatusCard(props) {
  return (() => {
    var _el$12 = _$getNextElement(_tmpl$5),
      _el$14 = _el$12.firstChild,
      [_el$15, _co$5] = _$getNextMarker(_el$14.nextSibling),
      _el$13 = _el$15.nextSibling;
    _$insert(_el$12, _$createComponent(CardHeading, {
      get title() {
        return props.data.title;
      },
      get headings() {
        return props.headings;
      }
    }), _el$15, _co$5);
    _$insert(_el$13, () => props.data.label);
    _$effect(_p$ => {
      var _v$4 = props.sectionLang,
        _v$5 = props.data.tone;
      _v$4 !== _p$.e && _$setAttribute(_el$12, "lang", _p$.e = _v$4);
      _v$5 !== _p$.t && _$setAttribute(_el$13, "data-tone", _p$.t = _v$5);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$12;
  })();
}
function ProgressCard(props) {
  const range = () => `${props.data.value} / ${props.data.max}`;
  return (() => {
    var _el$16 = _$getNextElement(_tmpl$6),
      _el$22 = _el$16.firstChild,
      [_el$23, _co$7] = _$getNextMarker(_el$22.nextSibling),
      _el$17 = _el$23.nextSibling,
      _el$19 = _el$17.firstChild,
      [_el$20, _co$6] = _$getNextMarker(_el$19.nextSibling),
      _el$18 = _el$20.nextSibling,
      _el$21 = _el$17.nextSibling;
    _$insert(_el$16, _$createComponent(CardHeading, {
      get title() {
        return props.data.title;
      },
      get headings() {
        return props.headings;
      }
    }), _el$23, _co$7);
    _$insert(_el$17, () => props.data.label, _el$20, _co$6);
    _$insert(_el$18, range);
    _$insert(_el$21, range);
    _$effect(_p$ => {
      var _v$6 = props.sectionLang,
        _v$7 = props.data.max;
      _v$6 !== _p$.e && _$setAttribute(_el$16, "lang", _p$.e = _v$6);
      _v$7 !== _p$.t && _$setAttribute(_el$18, "max", _p$.t = _v$7);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    _$effect(() => _$setProperty(_el$18, "value", props.data.value));
    return _el$16;
  })();
}
function TableCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (() => {
    var _el$24 = _$getNextElement(_tmpl$8),
      _el$25 = _el$24.firstChild,
      _el$26 = _el$25.firstChild,
      _el$27 = _el$26.firstChild,
      _el$29 = _el$27.firstChild,
      [_el$30, _co$8] = _$getNextMarker(_el$29.nextSibling),
      _el$31 = _el$30.nextSibling,
      [_el$32, _co$9] = _$getNextMarker(_el$31.nextSibling),
      _el$33 = _el$27.nextSibling,
      _el$34 = _el$33.firstChild,
      _el$35 = _el$33.nextSibling;
    _$insert(_el$27, () => props.data.title, _el$30, _co$8);
    _$insert(_el$27, _$createComponent(Show, {
      get when() {
        return props.data.description;
      },
      get children() {
        return [' ', (() => {
          var _el$28 = _$getNextElement(_tmpl$7);
          _$insert(_el$28, () => props.data.description);
          return _el$28;
        })()];
      }
    }), _el$32, _co$9);
    _$insert(_el$34, _$createComponent(Index, {
      get each() {
        return props.data.columns;
      },
      children: column => (() => {
        var _el$36 = _$getNextElement(_tmpl$9);
        _$insert(_el$36, column);
        return _el$36;
      })()
    }));
    _$insert(_el$35, _$createComponent(Show, {
      get when() {
        return props.data.rows.length;
      },
      get fallback() {
        return (() => {
          var _el$37 = _$getNextElement(_tmpl$0),
            _el$38 = _el$37.firstChild;
          _$effect(_p$ => {
            var _v$0 = props.data.columns.length,
              _v$1 = english().lang,
              _v$10 = english().dir;
            _v$0 !== _p$.e && _$setAttribute(_el$38, "colspan", _p$.e = _v$0);
            _v$1 !== _p$.t && _$setAttribute(_el$38, "lang", _p$.t = _v$1);
            _v$10 !== _p$.a && _$setAttribute(_el$38, "dir", _p$.a = _v$10);
            return _p$;
          }, {
            e: undefined,
            t: undefined,
            a: undefined
          });
          return _el$37;
        })();
      },
      get children() {
        return _$createComponent(Index, {
          get each() {
            return props.data.rows;
          },
          children: row => (() => {
            var _el$39 = _$getNextElement(_tmpl$1);
            _$insert(_el$39, _$createComponent(Index, {
              get each() {
                return row();
              },
              children: (cell, index) => _$createComponent(Show, {
                get when() {
                  return props.data.rowHeaders && index === 0;
                },
                get fallback() {
                  return (() => {
                    var _el$41 = _$getNextElement(_tmpl$11);
                    _$insert(_el$41, cell);
                    return _el$41;
                  })();
                },
                get children() {
                  var _el$40 = _$getNextElement(_tmpl$10);
                  _$insert(_el$40, cell);
                  return _el$40;
                }
              })
            }));
            return _el$39;
          })()
        });
      }
    }));
    _$effect(_p$ => {
      var _v$8 = props.sectionLang,
        _v$9 = props.data.title;
      _v$8 !== _p$.e && _$setAttribute(_el$24, "lang", _p$.e = _v$8);
      _v$9 !== _p$.t && _$setAttribute(_el$25, "aria-label", _p$.t = _v$9);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$24;
  })();
}
function SectionCard(props) {
  return (() => {
    var _el$42 = _$getNextElement(_tmpl$12),
      _el$43 = _el$42.firstChild,
      [_el$44, _co$0] = _$getNextMarker(_el$43.nextSibling),
      _el$45 = _el$44.nextSibling,
      [_el$46, _co$1] = _$getNextMarker(_el$45.nextSibling);
    _$insert(_el$42, _$createComponent(CardHeading, {
      get title() {
        return props.data.title;
      },
      get headings() {
        return props.headings;
      }
    }), _el$44, _co$0);
    _$insert(_el$42, _$createComponent(Index, {
      get each() {
        return props.data.paragraphs;
      },
      children: paragraph => (() => {
        var _el$47 = _$getNextElement(_tmpl$3);
        _$insert(_el$47, paragraph);
        return _el$47;
      })()
    }), _el$46, _co$1);
    _$effect(() => _$setAttribute(_el$42, "lang", props.sectionLang));
    return _el$42;
  })();
}
function CalloutCard(props) {
  return (() => {
    var _el$48 = _$getNextElement(_tmpl$13),
      _el$50 = _el$48.firstChild,
      [_el$51, _co$10] = _$getNextMarker(_el$50.nextSibling),
      _el$49 = _el$51.nextSibling;
    _$insert(_el$48, _$createComponent(CardHeading, {
      get title() {
        return props.data.title;
      },
      get headings() {
        return props.headings;
      }
    }), _el$51, _co$10);
    _$insert(_el$49, () => props.data.text);
    _$effect(() => _$setAttribute(_el$48, "lang", props.sectionLang));
    return _el$48;
  })();
}
function MetadataCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (() => {
    var _el$52 = _$getNextElement(_tmpl$15),
      _el$55 = _el$52.firstChild,
      [_el$56, _co$11] = _$getNextMarker(_el$55.nextSibling),
      _el$53 = _el$56.nextSibling,
      _el$57 = _el$53.nextSibling,
      [_el$58, _co$12] = _$getNextMarker(_el$57.nextSibling);
    _$insert(_el$52, _$createComponent(CardHeading, {
      get title() {
        return props.data.title;
      },
      get headings() {
        return props.headings;
      }
    }), _el$56, _co$11);
    _$insert(_el$53, _$createComponent(Index, {
      get each() {
        return props.data.entries;
      },
      children: entry => (() => {
        var _el$59 = _$getNextElement(_tmpl$16),
          _el$60 = _el$59.firstChild,
          _el$61 = _el$60.nextSibling;
        _$insert(_el$60, () => entry().label);
        _$insert(_el$61, () => entry().value);
        return _el$59;
      })()
    }));
    _$insert(_el$52, _$createComponent(Show, {
      get when() {
        return !props.data.entries.length;
      },
      get children() {
        var _el$54 = _$getNextElement(_tmpl$14);
        _$effect(_p$ => {
          var _v$11 = english().lang,
            _v$12 = english().dir;
          _v$11 !== _p$.e && _$setAttribute(_el$54, "lang", _p$.e = _v$11);
          _v$12 !== _p$.t && _$setAttribute(_el$54, "dir", _p$.t = _v$12);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$54;
      }
    }), _el$58, _co$12);
    _$effect(() => _$setAttribute(_el$52, "lang", props.sectionLang));
    return _el$52;
  })();
}
function GroupedTableCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (() => {
    var _el$62 = _$getNextElement(_tmpl$17),
      _el$64 = _el$62.firstChild,
      [_el$65, _co$13] = _$getNextMarker(_el$64.nextSibling),
      _el$66 = _el$65.nextSibling,
      [_el$67, _co$14] = _$getNextMarker(_el$66.nextSibling),
      _el$68 = _el$67.nextSibling,
      [_el$69, _co$15] = _$getNextMarker(_el$68.nextSibling);
    _$insert(_el$62, _$createComponent(CardHeading, {
      get title() {
        return props.data.title;
      },
      get headings() {
        return props.headings;
      }
    }), _el$65, _co$13);
    _$insert(_el$62, _$createComponent(Show, {
      get when() {
        return props.data.description;
      },
      get children() {
        var _el$63 = _$getNextElement(_tmpl$3);
        _$insert(_el$63, () => props.data.description);
        return _el$63;
      }
    }), _el$67, _co$14);
    _$insert(_el$62, _$createComponent(Show, {
      get when() {
        return props.data.groups.length;
      },
      get fallback() {
        return (() => {
          var _el$70 = _$getNextElement(_tmpl$18);
          _$effect(_p$ => {
            var _v$13 = english().lang,
              _v$14 = english().dir;
            _v$13 !== _p$.e && _$setAttribute(_el$70, "lang", _p$.e = _v$13);
            _v$14 !== _p$.t && _$setAttribute(_el$70, "dir", _p$.t = _v$14);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          return _el$70;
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
    }), _el$69, _co$15);
    _$effect(() => _$setAttribute(_el$62, "lang", props.sectionLang));
    return _el$62;
  })();
}
function RecommendationsCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  const itemTag = () => props.headings?.item ?? 'h3';
  return (() => {
    var _el$71 = _$getNextElement(_tmpl$12),
      _el$73 = _el$71.firstChild,
      [_el$74, _co$16] = _$getNextMarker(_el$73.nextSibling),
      _el$75 = _el$74.nextSibling,
      [_el$76, _co$17] = _$getNextMarker(_el$75.nextSibling);
    _$insert(_el$71, _$createComponent(CardHeading, {
      get title() {
        return props.data.title;
      },
      get headings() {
        return props.headings;
      }
    }), _el$74, _co$16);
    _$insert(_el$71, _$createComponent(Show, {
      get when() {
        return props.data.items.length;
      },
      get fallback() {
        return (() => {
          var _el$77 = _$getNextElement(_tmpl$20);
          _$effect(_p$ => {
            var _v$15 = english().lang,
              _v$16 = english().dir;
            _v$15 !== _p$.e && _$setAttribute(_el$77, "lang", _p$.e = _v$15);
            _v$16 !== _p$.t && _$setAttribute(_el$77, "dir", _p$.t = _v$16);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          return _el$77;
        })();
      },
      get children() {
        var _el$72 = _$getNextElement(_tmpl$19);
        _$insert(_el$72, _$createComponent(Index, {
          get each() {
            return props.data.items;
          },
          children: item => (() => {
            var _el$78 = _$getNextElement(_tmpl$25),
              _el$96 = _el$78.firstChild,
              [_el$97, _co$21] = _$getNextMarker(_el$96.nextSibling),
              _el$79 = _el$97.nextSibling,
              _el$98 = _el$79.nextSibling,
              [_el$99, _co$22] = _$getNextMarker(_el$98.nextSibling),
              _el$100 = _el$99.nextSibling,
              [_el$101, _co$23] = _$getNextMarker(_el$100.nextSibling);
            _$insert(_el$78, _$createComponent(Show, {
              get when() {
                return itemTag() !== 'h3';
              },
              get fallback() {
                return (() => {
                  var _el$102 = _$getNextElement(_tmpl$26);
                  _$insert(_el$102, () => item().title);
                  return _el$102;
                })();
              },
              get children() {
                return _$createComponent(Dynamic, {
                  get component() {
                    return itemTag();
                  },
                  "class": "ts-item-heading",
                  get children() {
                    return item().title;
                  }
                });
              }
            }), _el$97, _co$21);
            _$insert(_el$79, () => item().action);
            _$insert(_el$78, _$createComponent(Show, {
              get when() {
                return item().rationale;
              },
              get children() {
                var _el$80 = _$getNextElement(_tmpl$21),
                  _el$81 = _el$80.firstChild,
                  _el$82 = _el$81.nextSibling,
                  _el$83 = _el$82.nextSibling,
                  [_el$84, _co$18] = _$getNextMarker(_el$83.nextSibling);
                _$insert(_el$80, () => item().rationale, _el$84, _co$18);
                _$effect(_p$ => {
                  var _v$17 = english().lang,
                    _v$18 = english().dir;
                  _v$17 !== _p$.e && _$setAttribute(_el$81, "lang", _p$.e = _v$17);
                  _v$18 !== _p$.t && _$setAttribute(_el$81, "dir", _p$.t = _v$18);
                  return _p$;
                }, {
                  e: undefined,
                  t: undefined
                });
                return _el$80;
              }
            }), _el$99, _co$22);
            _$insert(_el$78, _$createComponent(Show, {
              get when() {
                return item().owner || item().status;
              },
              get children() {
                var _el$85 = _$getNextElement(_tmpl$24),
                  _el$92 = _el$85.firstChild,
                  [_el$93, _co$19] = _$getNextMarker(_el$92.nextSibling),
                  _el$94 = _el$93.nextSibling,
                  [_el$95, _co$20] = _$getNextMarker(_el$94.nextSibling);
                _$insert(_el$85, _$createComponent(Show, {
                  get when() {
                    return item().owner;
                  },
                  get children() {
                    var _el$86 = _$getNextElement(_tmpl$22),
                      _el$87 = _el$86.firstChild,
                      _el$88 = _el$87.nextSibling;
                    _$insert(_el$88, () => item().owner);
                    _$effect(_p$ => {
                      var _v$19 = english().lang,
                        _v$20 = english().dir;
                      _v$19 !== _p$.e && _$setAttribute(_el$87, "lang", _p$.e = _v$19);
                      _v$20 !== _p$.t && _$setAttribute(_el$87, "dir", _p$.t = _v$20);
                      return _p$;
                    }, {
                      e: undefined,
                      t: undefined
                    });
                    return _el$86;
                  }
                }), _el$93, _co$19);
                _$insert(_el$85, _$createComponent(Show, {
                  get when() {
                    return item().status;
                  },
                  get children() {
                    var _el$89 = _$getNextElement(_tmpl$23),
                      _el$90 = _el$89.firstChild,
                      _el$91 = _el$90.nextSibling;
                    _$insert(_el$91, () => item().status);
                    _$effect(_p$ => {
                      var _v$21 = english().lang,
                        _v$22 = english().dir;
                      _v$21 !== _p$.e && _$setAttribute(_el$90, "lang", _p$.e = _v$21);
                      _v$22 !== _p$.t && _$setAttribute(_el$90, "dir", _p$.t = _v$22);
                      return _p$;
                    }, {
                      e: undefined,
                      t: undefined
                    });
                    return _el$89;
                  }
                }), _el$95, _co$20);
                return _el$85;
              }
            }), _el$101, _co$23);
            return _el$78;
          })()
        }));
        return _el$72;
      }
    }), _el$76, _co$17);
    _$effect(() => _$setAttribute(_el$71, "lang", props.sectionLang));
    return _el$71;
  })();
}
export function Metric(props) {
  return standaloneCard(MetricCard, props, 'metric', normalizeDashboardComponent, () => metricHeadingTag(props.headingLevel));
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
  const headings = createMemo(() => pageHeadingTags(props.headingLevel));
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
        var _el$103 = _$getNextElement(_tmpl$27),
          _el$104 = _el$103.firstChild,
          _el$106 = _el$104.nextSibling,
          [_el$107, _co$24] = _$getNextMarker(_el$106.nextSibling),
          _el$108 = _el$107.nextSibling,
          [_el$109, _co$25] = _$getNextMarker(_el$108.nextSibling);
        _$insert(_el$104, () => model().category);
        _$insert(_el$103, _$createComponent(Show, {
          get when() {
            return headings().title !== 'h1';
          },
          get fallback() {
            return (() => {
              var _el$112 = _$getNextElement(_tmpl$30);
              _$insert(_el$112, () => model().title);
              return _el$112;
            })();
          },
          get children() {
            return _$createComponent(Dynamic, {
              get component() {
                return headings().title;
              },
              "class": "ts-page-heading",
              get children() {
                return model().title;
              }
            });
          }
        }), _el$107, _co$24);
        _$insert(_el$103, _$createComponent(Show, {
          get when() {
            return model().subtitle;
          },
          get children() {
            var _el$105 = _$getNextElement(_tmpl$3);
            _$insert(_el$105, () => model().subtitle);
            return _el$105;
          }
        }), _el$109, _co$25);
        _$effect(_p$ => {
          var _v$23 = model().defaultCategory ? english().lang : undefined,
            _v$24 = model().defaultCategory ? english().dir : undefined;
          _v$23 !== _p$.e && _$setAttribute(_el$104, "lang", _p$.e = _v$23);
          _v$24 !== _p$.t && _$setAttribute(_el$104, "dir", _p$.t = _v$24);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$103;
      })(), (() => {
        var _el$110 = _$getNextElement(_tmpl$28);
        _$insert(_el$110, _$createComponent(Index, {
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
            },
            get headings() {
              return headings();
            }
          })
        }));
        return _el$110;
      })(), (() => {
        var _el$111 = _$getNextElement(_tmpl$29);
        _$insert(_el$111, () => model().footer);
        _$effect(_p$ => {
          var _v$25 = model().defaultFooter ? english().lang : undefined,
            _v$26 = model().defaultFooter ? english().dir : undefined;
          _v$25 !== _p$.e && _$setAttribute(_el$111, "lang", _p$.e = _v$25);
          _v$26 !== _p$.t && _$setAttribute(_el$111, "dir", _p$.t = _v$26);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$111;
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
    },
    get headingLevel() {
      return props.headingLevel;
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
    },
    get headingLevel() {
      return props.headingLevel;
    }
  });
}
