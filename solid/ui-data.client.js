// Generated from solid/ui-data.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
import { delegateEvents as _$delegateEvents } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { setProperty as _$setProperty } from "solid-js/web";
import { getNextMarker as _$getNextMarker } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { setAttribute as _$setAttribute } from "solid-js/web";
import { effect as _$effect } from "solid-js/web";
import { getNextElement as _$getNextElement } from "solid-js/web";
import { runHydrationEvents as _$runHydrationEvents } from "solid-js/web";
import { insert as _$insert } from "solid-js/web";
var _tmpl$ = /*#__PURE__*/_$template(`<button type=button class=ts-data-table-detail-toggle>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<td>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<tr><!$><!/><!$><!/>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<tr class=ts-data-table-detail-row><td class=ts-data-table-detail>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=ts-data-table-tools><label><!$><!/><input type=search></label><output class=ts-data-table-count><!$><!/> of <!$><!/> results`),
  _tmpl$6 = /*#__PURE__*/_$template(`<th scope=col>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=ts-data-table><!$><!/><div class=ts-table-scroll role=region tabindex=0><table><caption></caption><thead><tr><!$><!/><!$><!/></tr></thead><!$><!/>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button class=ts-data-table-sort>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<tbody><tr><td>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<tr class=ts-data-table-group><th scope=rowgroup>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<tbody><!$><!/><!$><!/>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<span class=ts-badge>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<p>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<div class=ts-panel-actions>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<header class=ts-panel-header><div><!$><!/><!$><!/></div><!$><!/>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<section class=ts-panel><!$><!/><!$><!/>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<section class=ts-empty-state><!$><!/><!$><!/><!$><!/>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<div class=ts-view-state-message><strong></strong><!$><!/>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<div class=ts-view-state-skeleton aria-hidden=true>`),
  _tmpl$19 = /*#__PURE__*/_$template(`<div class=ts-view-state-content>`),
  _tmpl$20 = /*#__PURE__*/_$template(`<div class=ts-view-state><!$><!/><!$><!/><!$><!/><!$><!/>`);
import { createMemo, createSignal, For, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { metricHeadingTag } from '../common/validation.js';
import { hasContent, nextSort, tableEntries, tableSections, toggleDetail, viewTitles } from '../common/ui-data.js';
function DataRow(props) {
  const detail = createMemo(() => props.getRowDetail?.(props.entry.row));
  const available = () => hasContent(detail());
  const open = () => available() && props.expanded.has(props.entry.id);
  const detailId = () => `${props.tableId}-detail-${props.entry.index}`;
  return [(() => {
    var _el$ = _$getNextElement(_tmpl$3),
      _el$4 = _el$.firstChild,
      [_el$5, _co$] = _$getNextMarker(_el$4.nextSibling),
      _el$6 = _el$5.nextSibling,
      [_el$7, _co$2] = _$getNextMarker(_el$6.nextSibling);
    _$insert(_el$, _$createComponent(Show, {
      get when() {
        return props.getRowDetail;
      },
      get children() {
        var _el$2 = _$getNextElement(_tmpl$2);
        _$insert(_el$2, _$createComponent(Show, {
          get when() {
            return available();
          },
          get children() {
            var _el$3 = _$getNextElement(_tmpl$);
            _el$3.$$click = () => props.onToggle(props.entry.id);
            _$insert(_el$3, () => props.detailLabel);
            _$effect(_p$ => {
              var _v$ = `${props.detailLabel}: ${props.entry.label}`,
                _v$2 = open(),
                _v$3 = detailId();
              _v$ !== _p$.e && _$setAttribute(_el$3, "aria-label", _p$.e = _v$);
              _v$2 !== _p$.t && _$setAttribute(_el$3, "aria-expanded", _p$.t = _v$2);
              _v$3 !== _p$.a && _$setAttribute(_el$3, "aria-controls", _p$.a = _v$3);
              return _p$;
            }, {
              e: undefined,
              t: undefined,
              a: undefined
            });
            _$runHydrationEvents();
            return _el$3;
          }
        }));
        return _el$2;
      }
    }), _el$5, _co$);
    _$insert(_el$, _$createComponent(For, {
      get each() {
        return props.columns;
      },
      children: (column, index) => _$createComponent(Dynamic, {
        get component() {
          return column.rowHeader ? 'th' : 'td';
        },
        get scope() {
          return column.rowHeader ? 'row' : undefined;
        },
        get children() {
          return _$memo(() => !!column.render)() ? column.render(props.entry.row) : String(props.entry.values[index()] ?? '');
        }
      })
    }), _el$7, _co$2);
    return _el$;
  })(), _$createComponent(Show, {
    get when() {
      return available();
    },
    get children() {
      var _el$8 = _$getNextElement(_tmpl$4),
        _el$9 = _el$8.firstChild;
      _$insert(_el$9, _$createComponent(Show, {
        get when() {
          return open();
        },
        get children() {
          return detail();
        }
      }));
      _$effect(_p$ => {
        var _v$4 = detailId(),
          _v$5 = !open(),
          _v$6 = props.span;
        _v$4 !== _p$.e && _$setAttribute(_el$8, "id", _p$.e = _v$4);
        _v$5 !== _p$.t && _$setProperty(_el$8, "hidden", _p$.t = _v$5);
        _v$6 !== _p$.a && _$setAttribute(_el$9, "colspan", _p$.a = _v$6);
        return _p$;
      }, {
        e: undefined,
        t: undefined,
        a: undefined
      });
      return _el$8;
    }
  })];
}
export function DataTable(props) {
  const [query, setQuery] = createSignal('');
  const [sort, setSort] = createSignal(null);
  const [expanded, setExpanded] = createSignal(new Set());
  const entries = createMemo(() => tableEntries(props.rows, props.columns, props.getRowId, props.getRowGroup));
  const sections = createMemo(() => tableSections(entries(), props.columns, props.searchLabel ? query() : '', sort()));
  const count = createMemo(() => sections().reduce((total, section) => total + section.rows.length, 0));
  const span = () => props.columns.length + Number(!!props.getRowDetail);
  const detailLabel = () => props.detailLabel ?? 'Details';
  return (() => {
    var _el$0 = _$getNextElement(_tmpl$7),
      _el$33 = _el$0.firstChild,
      [_el$34, _co$9] = _$getNextMarker(_el$33.nextSibling),
      _el$21 = _el$34.nextSibling,
      _el$22 = _el$21.firstChild,
      _el$23 = _el$22.firstChild,
      _el$24 = _el$23.nextSibling,
      _el$25 = _el$24.firstChild,
      _el$27 = _el$25.firstChild,
      [_el$28, _co$6] = _$getNextMarker(_el$27.nextSibling),
      _el$29 = _el$28.nextSibling,
      [_el$30, _co$7] = _$getNextMarker(_el$29.nextSibling),
      _el$31 = _el$24.nextSibling,
      [_el$32, _co$8] = _$getNextMarker(_el$31.nextSibling);
    _$insert(_el$0, _$createComponent(Show, {
      get when() {
        return props.searchLabel;
      },
      get children() {
        var _el$1 = _$getNextElement(_tmpl$5),
          _el$10 = _el$1.firstChild,
          _el$12 = _el$10.firstChild,
          [_el$13, _co$3] = _$getNextMarker(_el$12.nextSibling),
          _el$11 = _el$13.nextSibling,
          _el$14 = _el$10.nextSibling,
          _el$17 = _el$14.firstChild,
          [_el$18, _co$4] = _$getNextMarker(_el$17.nextSibling),
          _el$15 = _el$18.nextSibling,
          _el$19 = _el$15.nextSibling,
          [_el$20, _co$5] = _$getNextMarker(_el$19.nextSibling),
          _el$16 = _el$20.nextSibling;
        _$insert(_el$10, () => props.searchLabel, _el$13, _co$3);
        _el$11.$$input = event => setQuery(event.currentTarget.value);
        _$insert(_el$14, count, _el$18, _co$4);
        _$insert(_el$14, () => props.rows.length, _el$20, _co$5);
        _$effect(() => _$setProperty(_el$11, "value", query()));
        _$runHydrationEvents();
        return _el$1;
      }
    }), _el$34, _co$9);
    _$insert(_el$23, () => props.caption);
    _$insert(_el$25, _$createComponent(Show, {
      get when() {
        return props.getRowDetail;
      },
      get children() {
        var _el$26 = _$getNextElement(_tmpl$6);
        _$insert(_el$26, detailLabel);
        return _el$26;
      }
    }), _el$28, _co$6);
    _$insert(_el$25, _$createComponent(For, {
      get each() {
        return props.columns;
      },
      children: column => (() => {
        var _el$35 = _$getNextElement(_tmpl$6);
        _$insert(_el$35, _$createComponent(Show, {
          get when() {
            return column.sortable;
          },
          get fallback() {
            return column.label;
          },
          get children() {
            var _el$36 = _$getNextElement(_tmpl$8);
            _el$36.$$click = () => setSort(current => nextSort(current, column.id));
            _$insert(_el$36, () => column.label);
            _$runHydrationEvents();
            return _el$36;
          }
        }));
        _$effect(() => _$setAttribute(_el$35, "aria-sort", column.sortable && sort()?.id === column.id ? sort().direction : undefined));
        return _el$35;
      })()
    }), _el$30, _co$7);
    _$insert(_el$22, _$createComponent(Show, {
      get when() {
        return count();
      },
      get fallback() {
        return (() => {
          var _el$37 = _$getNextElement(_tmpl$9),
            _el$38 = _el$37.firstChild,
            _el$39 = _el$38.firstChild;
          _$insert(_el$39, () => props.emptyLabel ?? 'No results');
          _$effect(() => _$setAttribute(_el$39, "colspan", span()));
          return _el$37;
        })();
      },
      get children() {
        return _$createComponent(Index, {
          get each() {
            return sections();
          },
          children: section => (() => {
            var _el$40 = _$getNextElement(_tmpl$1),
              _el$43 = _el$40.firstChild,
              [_el$44, _co$0] = _$getNextMarker(_el$43.nextSibling),
              _el$45 = _el$44.nextSibling,
              [_el$46, _co$1] = _$getNextMarker(_el$45.nextSibling);
            _$insert(_el$40, _$createComponent(Show, {
              get when() {
                return section().name !== undefined;
              },
              get children() {
                var _el$41 = _$getNextElement(_tmpl$0),
                  _el$42 = _el$41.firstChild;
                _$insert(_el$42, () => section().name);
                _$effect(() => _$setAttribute(_el$42, "colspan", span()));
                return _el$41;
              }
            }), _el$44, _co$0);
            _$insert(_el$40, _$createComponent(For, {
              get each() {
                return section().rows;
              },
              children: entry => _$createComponent(DataRow, {
                entry: entry,
                get columns() {
                  return props.columns;
                },
                get tableId() {
                  return props.id;
                },
                get detailLabel() {
                  return detailLabel();
                },
                get span() {
                  return span();
                },
                get getRowDetail() {
                  return props.getRowDetail;
                },
                get expanded() {
                  return expanded();
                },
                onToggle: id => setExpanded(current => toggleDetail(current, id))
              })
            }), _el$46, _co$1);
            _$effect(() => _$setAttribute(_el$40, "aria-label", section().name));
            return _el$40;
          })()
        });
      }
    }), _el$32, _co$8);
    _$effect(_p$ => {
      var _v$7 = props.layout === 'fit' ? 'fit' : undefined,
        _v$8 = props.caption;
      _v$7 !== _p$.e && _$setAttribute(_el$0, "data-layout", _p$.e = _v$7);
      _v$8 !== _p$.t && _$setAttribute(_el$21, "aria-label", _p$.t = _v$8);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$0;
  })();
}
export function Badge(props) {
  return (() => {
    var _el$47 = _$getNextElement(_tmpl$10);
    _$insert(_el$47, () => props.children);
    _$effect(() => _$setAttribute(_el$47, "data-tone", props.tone ?? 'neutral'));
    return _el$47;
  })();
}
export function Panel(props) {
  return (() => {
    var _el$48 = _$getNextElement(_tmpl$14),
      _el$59 = _el$48.firstChild,
      [_el$60, _co$13] = _$getNextMarker(_el$59.nextSibling),
      _el$61 = _el$60.nextSibling,
      [_el$62, _co$14] = _$getNextMarker(_el$61.nextSibling);
    _$insert(_el$48, _$createComponent(Show, {
      get when() {
        return props.title || props.description || hasContent(props.actions);
      },
      get children() {
        var _el$49 = _$getNextElement(_tmpl$13),
          _el$50 = _el$49.firstChild,
          _el$52 = _el$50.firstChild,
          [_el$53, _co$10] = _$getNextMarker(_el$52.nextSibling),
          _el$54 = _el$53.nextSibling,
          [_el$55, _co$11] = _$getNextMarker(_el$54.nextSibling),
          _el$57 = _el$50.nextSibling,
          [_el$58, _co$12] = _$getNextMarker(_el$57.nextSibling);
        _$insert(_el$50, _$createComponent(Show, {
          get when() {
            return props.title;
          },
          get children() {
            return _$createComponent(Dynamic, {
              get component() {
                return metricHeadingTag(props.headingLevel);
              },
              get children() {
                return props.title;
              }
            });
          }
        }), _el$53, _co$10);
        _$insert(_el$50, _$createComponent(Show, {
          get when() {
            return props.description;
          },
          get children() {
            var _el$51 = _$getNextElement(_tmpl$11);
            _$insert(_el$51, () => props.description);
            return _el$51;
          }
        }), _el$55, _co$11);
        _$insert(_el$49, _$createComponent(Show, {
          get when() {
            return hasContent(props.actions);
          },
          get children() {
            var _el$56 = _$getNextElement(_tmpl$12);
            _$insert(_el$56, () => props.actions);
            return _el$56;
          }
        }), _el$58, _co$12);
        return _el$49;
      }
    }), _el$60, _co$13);
    _$insert(_el$48, () => props.children, _el$62, _co$14);
    _$effect(() => _$setAttribute(_el$48, "aria-label", props.title));
    return _el$48;
  })();
}
export function EmptyState(props) {
  return (() => {
    var _el$63 = _$getNextElement(_tmpl$15),
      _el$65 = _el$63.firstChild,
      [_el$66, _co$15] = _$getNextMarker(_el$65.nextSibling),
      _el$67 = _el$66.nextSibling,
      [_el$68, _co$16] = _$getNextMarker(_el$67.nextSibling),
      _el$69 = _el$68.nextSibling,
      [_el$70, _co$17] = _$getNextMarker(_el$69.nextSibling);
    _$insert(_el$63, _$createComponent(Dynamic, {
      get component() {
        return metricHeadingTag(props.headingLevel);
      },
      get children() {
        return props.title;
      }
    }), _el$66, _co$15);
    _$insert(_el$63, _$createComponent(Show, {
      get when() {
        return props.description;
      },
      get children() {
        var _el$64 = _$getNextElement(_tmpl$11);
        _$insert(_el$64, () => props.description);
        return _el$64;
      }
    }), _el$68, _co$16);
    _$insert(_el$63, () => props.action, _el$70, _co$17);
    _$effect(() => _$setAttribute(_el$63, "aria-label", props.title));
    return _el$63;
  })();
}
export function ViewState(props) {
  return (() => {
    var _el$71 = _$getNextElement(_tmpl$20),
      _el$80 = _el$71.firstChild,
      [_el$81, _co$19] = _$getNextMarker(_el$80.nextSibling),
      _el$82 = _el$81.nextSibling,
      [_el$83, _co$20] = _$getNextMarker(_el$82.nextSibling),
      _el$84 = _el$83.nextSibling,
      [_el$85, _co$21] = _$getNextMarker(_el$84.nextSibling),
      _el$86 = _el$85.nextSibling,
      [_el$87, _co$22] = _$getNextMarker(_el$86.nextSibling);
    _$insert(_el$71, _$createComponent(Show, {
      get when() {
        return props.state !== 'ready';
      },
      get children() {
        return [(() => {
          var _el$72 = _$getNextElement(_tmpl$16),
            _el$73 = _el$72.firstChild,
            _el$75 = _el$73.nextSibling,
            [_el$76, _co$18] = _$getNextMarker(_el$75.nextSibling);
          _$insert(_el$73, () => props.title ?? viewTitles[props.state]);
          _$insert(_el$72, _$createComponent(Show, {
            get when() {
              return props.description;
            },
            get children() {
              var _el$74 = _$getNextElement(_tmpl$11);
              _$insert(_el$74, () => props.description);
              return _el$74;
            }
          }), _el$76, _co$18);
          _$effect(() => _$setAttribute(_el$72, "role", props.state === 'error' ? 'alert' : 'status'));
          return _el$72;
        })(), _$memo(() => props.action)];
      }
    }), _el$81, _co$19);
    _$insert(_el$71, _$createComponent(Show, {
      get when() {
        return _$memo(() => props.state === 'error')() && props.onRetry;
      },
      get children() {
        var _el$77 = _$getNextElement(_tmpl$17);
        _el$77.$$click = () => props.onRetry?.();
        _$insert(_el$77, () => props.retryLabel ?? 'Try again');
        _$runHydrationEvents();
        return _el$77;
      }
    }), _el$83, _co$20);
    _$insert(_el$71, _$createComponent(Show, {
      get when() {
        return props.state === 'loading';
      },
      get children() {
        return _$getNextElement(_tmpl$18);
      }
    }), _el$85, _co$21);
    _$insert(_el$71, _$createComponent(Show, {
      get when() {
        return props.state === 'ready' || props.state === 'stale';
      },
      get children() {
        var _el$79 = _$getNextElement(_tmpl$19);
        _$insert(_el$79, () => props.children);
        return _el$79;
      }
    }), _el$87, _co$22);
    _$effect(() => _$setAttribute(_el$71, "data-state", props.state));
    return _el$71;
  })();
}
_$delegateEvents(["click", "input"]);
