// Generated from solid/ui-data.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
import { delegateEvents as _$delegateEvents } from "solid-js/web";
import { use as _$use } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { getNextMarker as _$getNextMarker } from "solid-js/web";
import { runHydrationEvents as _$runHydrationEvents } from "solid-js/web";
import { insert as _$insert } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { setAttribute as _$setAttribute } from "solid-js/web";
import { getNextElement as _$getNextElement } from "solid-js/web";
import { setProperty as _$setProperty } from "solid-js/web";
import { effect as _$effect } from "solid-js/web";
var _tmpl$ = /*#__PURE__*/_$template(`<input type=checkbox>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<td class=ts-data-table-selection>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<button type=button class=ts-data-table-detail-toggle>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<td class=ts-data-table-disclosure>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<td class=ts-data-table-actions>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<tr><!$><!/><!$><!/><!$><!/><!$><!/>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<tr class=ts-data-table-detail-row><td class=ts-data-table-detail>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div class=ts-data-table-tools><label><!$><!/><input type=search></label><output class=ts-data-table-count>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<th scope=col class=ts-data-table-disclosure>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<th scope=col class=ts-data-table-actions>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<div class=ts-data-table><!$><!/><div class=ts-table-scroll role=region tabindex=0><table><caption></caption><thead><tr><!$><!/><!$><!/><!$><!/><!$><!/></tr></thead><!$><!/>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<th scope=col class=ts-data-table-selection>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<span class=ts-data-table-sort-label>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<span class=ts-data-table-sort-indicator aria-hidden=true>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<button type=button class=ts-data-table-sort>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<th scope=col>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<tbody><tr><td>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<tr class=ts-data-table-group><th scope=rowgroup>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<tbody><!$><!/><!$><!/>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<span class=ts-badge>`),
  _tmpl$19 = /*#__PURE__*/_$template(`<p>`),
  _tmpl$20 = /*#__PURE__*/_$template(`<div class=ts-panel-actions>`),
  _tmpl$21 = /*#__PURE__*/_$template(`<header class=ts-panel-header><div><!$><!/><!$><!/></div><!$><!/>`),
  _tmpl$22 = /*#__PURE__*/_$template(`<section class=ts-panel><!$><!/><!$><!/>`),
  _tmpl$23 = /*#__PURE__*/_$template(`<section class=ts-empty-state><!$><!/><!$><!/><!$><!/>`),
  _tmpl$24 = /*#__PURE__*/_$template(`<div class=ts-view-state-message><strong></strong><!$><!/>`),
  _tmpl$25 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$26 = /*#__PURE__*/_$template(`<div class=ts-view-state-skeleton aria-hidden=true>`),
  _tmpl$27 = /*#__PURE__*/_$template(`<div class=ts-view-state-content>`),
  _tmpl$28 = /*#__PURE__*/_$template(`<div class=ts-view-state><!$><!/><!$><!/><!$><!/><!$><!/>`);
import { createEffect, createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { metricHeadingTag } from '../common/validation.js';
import { activeTableSort, changeTableSelection, hasContent, matchRuns, nextSort, tableEntries, tableRowSelectionLabel, tableSearchCount, tableSections, tableSelectionState, toggleDetail, viewTitles } from '../common/ui-data.js';
function SelectionCheckbox(props) {
  function change(event) {
    const input = event.currentTarget;
    if (!props.disabled) props.onChange(input.checked);
    input.checked = props.checked;
    input.indeterminate = !!props.mixed;
  }
  return (() => {
    var _el$ = _$getNextElement(_tmpl$);
    _el$.addEventListener("change", change);
    _$effect(_p$ => {
      var _v$ = props.label,
        _v$2 = !!props.mixed,
        _v$3 = props.disabled;
      _v$ !== _p$.e && _$setAttribute(_el$, "aria-label", _p$.e = _v$);
      _v$2 !== _p$.t && (_el$.indeterminate = _p$.t = _v$2);
      _v$3 !== _p$.a && _$setProperty(_el$, "disabled", _p$.a = _v$3);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    _$effect(() => _$setProperty(_el$, "checked", props.checked));
    return _el$;
  })();
}
function DataRow(props) {
  const detail = createMemo(() => props.getRowDetail?.(props.entry.row));
  const available = () => hasContent(detail());
  const open = () => available() && props.expanded.has(props.entry.id);
  const detailId = () => `${props.tableId}-detail-${props.entry.index}`;
  return [(() => {
    var _el$2 = _$getNextElement(_tmpl$6),
      _el$7 = _el$2.firstChild,
      [_el$8, _co$] = _$getNextMarker(_el$7.nextSibling),
      _el$9 = _el$8.nextSibling,
      [_el$0, _co$2] = _$getNextMarker(_el$9.nextSibling),
      _el$1 = _el$0.nextSibling,
      [_el$10, _co$3] = _$getNextMarker(_el$1.nextSibling),
      _el$11 = _el$10.nextSibling,
      [_el$12, _co$4] = _$getNextMarker(_el$11.nextSibling);
    _$insert(_el$2, _$createComponent(Show, {
      get when() {
        return props.selection;
      },
      get children() {
        var _el$3 = _$getNextElement(_tmpl$2);
        _$insert(_el$3, _$createComponent(SelectionCheckbox, {
          get label() {
            return tableRowSelectionLabel(props.selection, props.entry);
          },
          get checked() {
            return props.selected;
          },
          get disabled() {
            return !props.selectable;
          },
          onChange: checked => props.onSelect([props.entry.id], checked)
        }));
        return _el$3;
      }
    }), _el$8, _co$);
    _$insert(_el$2, _$createComponent(Show, {
      get when() {
        return props.getRowDetail;
      },
      get children() {
        var _el$4 = _$getNextElement(_tmpl$4);
        _$insert(_el$4, _$createComponent(Show, {
          get when() {
            return available();
          },
          get children() {
            var _el$5 = _$getNextElement(_tmpl$3);
            _el$5.$$click = () => props.onToggle(props.entry.id);
            _$insert(_el$5, () => props.detailLabel);
            _$effect(_p$ => {
              var _v$4 = `${props.detailLabel}: ${props.entry.label}`,
                _v$5 = open(),
                _v$6 = detailId();
              _v$4 !== _p$.e && _$setAttribute(_el$5, "aria-label", _p$.e = _v$4);
              _v$5 !== _p$.t && _$setAttribute(_el$5, "aria-expanded", _p$.t = _v$5);
              _v$6 !== _p$.a && _$setAttribute(_el$5, "aria-controls", _p$.a = _v$6);
              return _p$;
            }, {
              e: undefined,
              t: undefined,
              a: undefined
            });
            _$runHydrationEvents();
            return _el$5;
          }
        }));
        return _el$4;
      }
    }), _el$0, _co$2);
    _$insert(_el$2, _$createComponent(For, {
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
    }), _el$10, _co$3);
    _$insert(_el$2, _$createComponent(Show, {
      get when() {
        return props.getRowActions;
      },
      get children() {
        var _el$6 = _$getNextElement(_tmpl$5);
        _$insert(_el$6, () => props.getRowActions?.(props.entry.row, String(props.entry.label)));
        return _el$6;
      }
    }), _el$12, _co$4);
    return _el$2;
  })(), _$createComponent(Show, {
    get when() {
      return available();
    },
    get children() {
      var _el$13 = _$getNextElement(_tmpl$7),
        _el$14 = _el$13.firstChild;
      _$insert(_el$14, _$createComponent(Show, {
        get when() {
          return open();
        },
        get children() {
          return detail();
        }
      }));
      _$effect(_p$ => {
        var _v$7 = detailId(),
          _v$8 = !open(),
          _v$9 = props.span;
        _v$7 !== _p$.e && _$setAttribute(_el$13, "id", _p$.e = _v$7);
        _v$8 !== _p$.t && _$setProperty(_el$13, "hidden", _p$.t = _v$8);
        _v$9 !== _p$.a && _$setAttribute(_el$14, "colspan", _p$.a = _v$9);
        return _p$;
      }, {
        e: undefined,
        t: undefined,
        a: undefined
      });
      return _el$13;
    }
  })];
}
export function DataTable(props) {
  const [localQuery, setLocalQuery] = createSignal('');
  const [localSort, setLocalSort] = createSignal(null);
  const [expanded, setExpanded] = createSignal(new Set());
  const manualSearch = () => props.searchMode === 'manual';
  const manualSort = () => props.sortMode === 'manual';
  const controlledSort = () => manualSort() || props.sortState !== undefined;
  const canSort = () => !controlledSort() || !!props.onSortChange;
  const filter = () => manualSearch() ? '' : props.searchQuery ?? (props.searchLabel ? localQuery() : '');
  const sort = createMemo(() => activeTableSort(props.columns, controlledSort() ? props.sortState : localSort()));
  const entries = createMemo(() => tableEntries(props.rows, props.columns, props.getRowId, props.getRowGroup));
  const sections = createMemo(() => tableSections(entries(), props.columns, filter(), sort(), manualSort()));
  let table;
  let pendingBodyFocus;
  function clearBodyFocus() {
    if (!pendingBodyFocus) return;
    pendingBodyFocus.target.removeEventListener('blur', pendingBodyFocus.cancel);
    pendingBodyFocus = undefined;
  }
  const bodies = createMemo(previous => {
    const items = sections();
    const runs = matchRuns(manualSort() && props.getRowGroup ? items : null, previous?.runs);
    clearBodyFocus();
    // A keyed tbody move can blur a retained control even though the node
    // survives. Capture only a focused table-body descendant before a reorder.
    if (table && runs && previous?.runs && (runs.keys.length !== previous.runs.keys.length || runs.keys.some((key, index) => key !== previous.runs.keys[index]))) {
      const target = table.ownerDocument.activeElement;
      const body = target?.closest('tbody');
      const oldKey = body && previous.runs.keys[Array.from(table.tBodies).indexOf(body)];
      if (oldKey !== undefined && runs.keys.includes(oldKey) && table.contains(target)) {
        const cancel = event => {
          if (event.relatedTarget || target.isConnected) clearBodyFocus();
        };
        pendingBodyFocus = {
          target,
          cancel
        };
        target.addEventListener('blur', cancel);
      }
    }
    const byKey = new Map(items.map((section, index) => [runs?.keys[index] ?? index, section]));
    return {
      runs,
      byKey
    };
  });
  createEffect(() => {
    bodies();
    const target = pendingBodyFocus?.target;
    clearBodyFocus();
    // Restore only the same retained element, and only when the DOM move
    // left focus on the body. A connected blur or another focused element wins.
    if (target?.isConnected && table.contains(target) && target.ownerDocument.activeElement === target.ownerDocument.body) {
      target.focus({
        preventScroll: true
      });
    }
  });
  onCleanup(clearBodyFocus);
  const count = createMemo(() => sections().reduce((total, section) => total + section.rows.length, 0));
  const selected = createMemo(() => props.selection ? new Set(props.selection.selectedIds) : null);
  const all = createMemo(() => selected() ? tableSelectionState(sections(), selected(), props.selection.isRowSelectable) : null);
  const span = () => props.columns.length + Number(!!props.getRowDetail) + Number(!!props.getRowActions) + Number(!!props.selection);
  const detailLabel = () => props.detailLabel ?? 'Details';
  function changeSearch(event) {
    const input = event.currentTarget;
    const next = input.value;
    if (props.searchQuery === undefined) setLocalQuery(next);
    props.onSearchChange?.(next);
    // Restore the host value when an edit is declined or transformed.
    if (props.searchQuery !== undefined && input.value !== props.searchQuery) input.value = props.searchQuery;
  }
  function changeSort(id) {
    const next = nextSort(sort(), id);
    if (!controlledSort()) setLocalSort(next);
    props.onSortChange?.(next);
  }
  function changeSelection(ids, checked) {
    props.selection.onChange(changeTableSelection(selected(), ids, checked));
  }
  return (() => {
    var _el$15 = _$getNextElement(_tmpl$1),
      _el$39 = _el$15.firstChild,
      [_el$40, _co$1] = _$getNextMarker(_el$39.nextSibling),
      _el$22 = _el$40.nextSibling,
      _el$23 = _el$22.firstChild,
      _el$24 = _el$23.firstChild,
      _el$25 = _el$24.nextSibling,
      _el$26 = _el$25.firstChild,
      _el$29 = _el$26.firstChild,
      [_el$30, _co$6] = _$getNextMarker(_el$29.nextSibling),
      _el$31 = _el$30.nextSibling,
      [_el$32, _co$7] = _$getNextMarker(_el$31.nextSibling),
      _el$33 = _el$32.nextSibling,
      [_el$34, _co$8] = _$getNextMarker(_el$33.nextSibling),
      _el$35 = _el$34.nextSibling,
      [_el$36, _co$9] = _$getNextMarker(_el$35.nextSibling),
      _el$37 = _el$25.nextSibling,
      [_el$38, _co$0] = _$getNextMarker(_el$37.nextSibling);
    _$insert(_el$15, _$createComponent(Show, {
      get when() {
        return props.searchLabel;
      },
      get children() {
        var _el$16 = _$getNextElement(_tmpl$8),
          _el$17 = _el$16.firstChild,
          _el$19 = _el$17.firstChild,
          [_el$20, _co$5] = _$getNextMarker(_el$19.nextSibling),
          _el$18 = _el$20.nextSibling,
          _el$21 = _el$17.nextSibling;
        _$insert(_el$17, () => props.searchLabel, _el$20, _co$5);
        _el$18.$$input = changeSearch;
        _$insert(_el$21, () => tableSearchCount(count(), props.rows.length, manualSearch()));
        _$effect(() => _$setProperty(_el$18, "readOnly", props.searchQuery !== undefined && !props.onSearchChange));
        _$effect(() => _$setProperty(_el$18, "value", props.searchQuery ?? localQuery()));
        _$runHydrationEvents();
        return _el$16;
      }
    }), _el$40, _co$1);
    var _ref$ = table;
    typeof _ref$ === "function" ? _$use(_ref$, _el$23) : table = _el$23;
    _$insert(_el$24, () => props.caption);
    _$insert(_el$26, _$createComponent(Show, {
      get when() {
        return all();
      },
      children: visible => (() => {
        var _el$41 = _$getNextElement(_tmpl$10);
        _$insert(_el$41, _$createComponent(SelectionCheckbox, {
          get label() {
            return props.selection.selectAllLabel ?? 'Select all visible rows';
          },
          get checked() {
            return visible().checked;
          },
          get mixed() {
            return visible().mixed;
          },
          get disabled() {
            return !visible().ids.size;
          },
          onChange: checked => changeSelection(visible().ids, checked)
        }));
        return _el$41;
      })()
    }), _el$30, _co$6);
    _$insert(_el$26, _$createComponent(Show, {
      get when() {
        return props.getRowDetail;
      },
      get children() {
        var _el$27 = _$getNextElement(_tmpl$9);
        _$insert(_el$27, detailLabel);
        return _el$27;
      }
    }), _el$32, _co$7);
    _$insert(_el$26, _$createComponent(For, {
      get each() {
        return props.columns;
      },
      children: column => {
        const direction = () => sort()?.id === column.id ? sort().direction : undefined;
        const label = () => _$createComponent(Show, {
          get when() {
            return direction();
          },
          get fallback() {
            return column.label;
          },
          get children() {
            return [(() => {
              var _el$42 = _$getNextElement(_tmpl$11);
              _$insert(_el$42, () => column.label);
              return _el$42;
            })(), _$getNextElement(_tmpl$12)];
          }
        });
        return (() => {
          var _el$44 = _$getNextElement(_tmpl$14);
          _$insert(_el$44, _$createComponent(Show, {
            get when() {
              return _$memo(() => !!column.sortable)() && canSort();
            },
            get fallback() {
              return label();
            },
            get children() {
              var _el$45 = _$getNextElement(_tmpl$13);
              _el$45.$$click = () => changeSort(column.id);
              _$insert(_el$45, label);
              _$runHydrationEvents();
              return _el$45;
            }
          }));
          _$effect(() => _$setAttribute(_el$44, "aria-sort", direction()));
          return _el$44;
        })();
      }
    }), _el$34, _co$8);
    _$insert(_el$26, _$createComponent(Show, {
      get when() {
        return props.getRowActions;
      },
      get children() {
        var _el$28 = _$getNextElement(_tmpl$0);
        _$insert(_el$28, () => props.actionsLabel ?? 'Actions');
        return _el$28;
      }
    }), _el$36, _co$9);
    _$insert(_el$23, _$createComponent(Show, {
      get when() {
        return count();
      },
      get fallback() {
        return (() => {
          var _el$46 = _$getNextElement(_tmpl$15),
            _el$47 = _el$46.firstChild,
            _el$48 = _el$47.firstChild;
          _$insert(_el$48, () => props.emptyLabel ?? 'No results');
          _$effect(() => _$setAttribute(_el$48, "colspan", span()));
          return _el$46;
        })();
      },
      get children() {
        return _$createComponent(For, {
          get each() {
            return [...bodies().byKey.keys()];
          },
          children: key => {
            // Keep the last section readable until the keyed list disposes it.
            const section = createMemo(previous => bodies().byKey.get(key) ?? previous);
            const rowsById = createMemo(() => new Map(section().rows.map(entry => [entry.id, entry])));
            return (() => {
              var _el$49 = _$getNextElement(_tmpl$17),
                _el$52 = _el$49.firstChild,
                [_el$53, _co$10] = _$getNextMarker(_el$52.nextSibling),
                _el$54 = _el$53.nextSibling,
                [_el$55, _co$11] = _$getNextMarker(_el$54.nextSibling);
              _$insert(_el$49, _$createComponent(Show, {
                get when() {
                  return section().name !== undefined;
                },
                get children() {
                  var _el$50 = _$getNextElement(_tmpl$16),
                    _el$51 = _el$50.firstChild;
                  _$insert(_el$51, () => section().name);
                  _$effect(() => _$setAttribute(_el$51, "colspan", span()));
                  return _el$50;
                }
              }), _el$53, _co$10);
              _$insert(_el$49, _$createComponent(For, {
                get each() {
                  return [...rowsById().keys()];
                },
                children: id => {
                  // Keep the last entry readable until the list disposes a removed row.
                  const entry = createMemo(previous => rowsById().get(id) ?? previous);
                  return _$createComponent(DataRow, {
                    get entry() {
                      return entry();
                    },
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
                    get getRowActions() {
                      return props.getRowActions;
                    },
                    get expanded() {
                      return expanded();
                    },
                    get selection() {
                      return props.selection;
                    },
                    get selected() {
                      return selected()?.has(id);
                    },
                    get selectable() {
                      return all()?.ids.has(id);
                    },
                    onSelect: changeSelection,
                    onToggle: id => setExpanded(current => toggleDetail(current, id))
                  });
                }
              }), _el$55, _co$11);
              _$effect(() => _$setAttribute(_el$49, "aria-label", section().name));
              return _el$49;
            })();
          }
        });
      }
    }), _el$38, _co$0);
    _$effect(_p$ => {
      var _v$0 = props.layout === 'fit' ? 'fit' : undefined,
        _v$1 = props.caption;
      _v$0 !== _p$.e && _$setAttribute(_el$15, "data-layout", _p$.e = _v$0);
      _v$1 !== _p$.t && _$setAttribute(_el$22, "aria-label", _p$.t = _v$1);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$15;
  })();
}
export function Badge(props) {
  return (() => {
    var _el$56 = _$getNextElement(_tmpl$18);
    _$insert(_el$56, () => props.children);
    _$effect(() => _$setAttribute(_el$56, "data-tone", props.tone ?? 'neutral'));
    return _el$56;
  })();
}
export function Panel(props) {
  return (() => {
    var _el$57 = _$getNextElement(_tmpl$22),
      _el$68 = _el$57.firstChild,
      [_el$69, _co$15] = _$getNextMarker(_el$68.nextSibling),
      _el$70 = _el$69.nextSibling,
      [_el$71, _co$16] = _$getNextMarker(_el$70.nextSibling);
    _$insert(_el$57, _$createComponent(Show, {
      get when() {
        return props.title || props.description || hasContent(props.actions);
      },
      get children() {
        var _el$58 = _$getNextElement(_tmpl$21),
          _el$59 = _el$58.firstChild,
          _el$61 = _el$59.firstChild,
          [_el$62, _co$12] = _$getNextMarker(_el$61.nextSibling),
          _el$63 = _el$62.nextSibling,
          [_el$64, _co$13] = _$getNextMarker(_el$63.nextSibling),
          _el$66 = _el$59.nextSibling,
          [_el$67, _co$14] = _$getNextMarker(_el$66.nextSibling);
        _$insert(_el$59, _$createComponent(Show, {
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
        }), _el$62, _co$12);
        _$insert(_el$59, _$createComponent(Show, {
          get when() {
            return props.description;
          },
          get children() {
            var _el$60 = _$getNextElement(_tmpl$19);
            _$insert(_el$60, () => props.description);
            return _el$60;
          }
        }), _el$64, _co$13);
        _$insert(_el$58, _$createComponent(Show, {
          get when() {
            return hasContent(props.actions);
          },
          get children() {
            var _el$65 = _$getNextElement(_tmpl$20);
            _$insert(_el$65, () => props.actions);
            return _el$65;
          }
        }), _el$67, _co$14);
        return _el$58;
      }
    }), _el$69, _co$15);
    _$insert(_el$57, () => props.children, _el$71, _co$16);
    _$effect(() => _$setAttribute(_el$57, "aria-label", props.title));
    return _el$57;
  })();
}
export function EmptyState(props) {
  return (() => {
    var _el$72 = _$getNextElement(_tmpl$23),
      _el$74 = _el$72.firstChild,
      [_el$75, _co$17] = _$getNextMarker(_el$74.nextSibling),
      _el$76 = _el$75.nextSibling,
      [_el$77, _co$18] = _$getNextMarker(_el$76.nextSibling),
      _el$78 = _el$77.nextSibling,
      [_el$79, _co$19] = _$getNextMarker(_el$78.nextSibling);
    _$insert(_el$72, _$createComponent(Dynamic, {
      get component() {
        return metricHeadingTag(props.headingLevel);
      },
      get children() {
        return props.title;
      }
    }), _el$75, _co$17);
    _$insert(_el$72, _$createComponent(Show, {
      get when() {
        return props.description;
      },
      get children() {
        var _el$73 = _$getNextElement(_tmpl$19);
        _$insert(_el$73, () => props.description);
        return _el$73;
      }
    }), _el$77, _co$18);
    _$insert(_el$72, () => props.action, _el$79, _co$19);
    _$effect(() => _$setAttribute(_el$72, "aria-label", props.title));
    return _el$72;
  })();
}
export function ViewState(props) {
  return (() => {
    var _el$80 = _$getNextElement(_tmpl$28),
      _el$89 = _el$80.firstChild,
      [_el$90, _co$21] = _$getNextMarker(_el$89.nextSibling),
      _el$91 = _el$90.nextSibling,
      [_el$92, _co$22] = _$getNextMarker(_el$91.nextSibling),
      _el$93 = _el$92.nextSibling,
      [_el$94, _co$23] = _$getNextMarker(_el$93.nextSibling),
      _el$95 = _el$94.nextSibling,
      [_el$96, _co$24] = _$getNextMarker(_el$95.nextSibling);
    _$insert(_el$80, _$createComponent(Show, {
      get when() {
        return props.state !== 'ready';
      },
      get children() {
        return [(() => {
          var _el$81 = _$getNextElement(_tmpl$24),
            _el$82 = _el$81.firstChild,
            _el$84 = _el$82.nextSibling,
            [_el$85, _co$20] = _$getNextMarker(_el$84.nextSibling);
          _$insert(_el$82, () => props.title ?? viewTitles[props.state]);
          _$insert(_el$81, _$createComponent(Show, {
            get when() {
              return props.description;
            },
            get children() {
              var _el$83 = _$getNextElement(_tmpl$19);
              _$insert(_el$83, () => props.description);
              return _el$83;
            }
          }), _el$85, _co$20);
          _$effect(() => _$setAttribute(_el$81, "role", props.state === 'error' ? 'alert' : 'status'));
          return _el$81;
        })(), _$memo(() => props.action)];
      }
    }), _el$90, _co$21);
    _$insert(_el$80, _$createComponent(Show, {
      get when() {
        return _$memo(() => props.state === 'error')() && props.onRetry;
      },
      get children() {
        var _el$86 = _$getNextElement(_tmpl$25);
        _el$86.$$click = () => props.onRetry?.();
        _$insert(_el$86, () => props.retryLabel ?? 'Try again');
        _$runHydrationEvents();
        return _el$86;
      }
    }), _el$92, _co$22);
    _$insert(_el$80, _$createComponent(Show, {
      get when() {
        return props.state === 'loading';
      },
      get children() {
        return _$getNextElement(_tmpl$26);
      }
    }), _el$94, _co$23);
    _$insert(_el$80, _$createComponent(Show, {
      get when() {
        return props.state === 'ready' || props.state === 'stale';
      },
      get children() {
        var _el$88 = _$getNextElement(_tmpl$27);
        _$insert(_el$88, () => props.children);
        return _el$88;
      }
    }), _el$96, _co$24);
    _$effect(() => _$setAttribute(_el$80, "data-state", props.state));
    return _el$80;
  })();
}
_$delegateEvents(["click", "input"]);
