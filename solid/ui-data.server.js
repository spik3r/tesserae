// Generated from solid/ui-data.jsx by node solid/build.mjs.
import { memo as _$memo } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { ssr as _$ssr } from "solid-js/web";
import { ssrAttribute as _$ssrAttribute } from "solid-js/web";
import { escape as _$escape } from "solid-js/web";
import { ssrHydrationKey as _$ssrHydrationKey } from "solid-js/web";
var _tmpl$ = ["<input", " type=\"checkbox\"", "", "", ">"],
  _tmpl$2 = ["<td", " class=\"ts-data-table-selection\">", "</td>"],
  _tmpl$3 = ["<button", " type=\"button\" class=\"ts-data-table-detail-toggle\" aria-label=\"", "\"", ">", "</button>"],
  _tmpl$4 = ["<td", " class=\"ts-data-table-disclosure\">", "</td>"],
  _tmpl$5 = ["<td", " class=\"ts-data-table-actions\">", "</td>"],
  _tmpl$6 = ["<tr", "><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></tr>"],
  _tmpl$7 = ["<tr", " class=\"ts-data-table-detail-row\"", "><td", " class=\"ts-data-table-detail\">", "</td></tr>"],
  _tmpl$8 = ["<div", " class=\"ts-data-table-tools\"><label><!--$-->", "<!--/--><input type=\"search\"", "", "></label><output class=\"ts-data-table-count\">", "</output></div>"],
  _tmpl$9 = ["<th", " scope=\"col\" class=\"ts-data-table-disclosure\">", "</th>"],
  _tmpl$0 = ["<th", " scope=\"col\" class=\"ts-data-table-actions\">", "</th>"],
  _tmpl$1 = ["<div", " class=\"ts-data-table\"", "><!--$-->", "<!--/--><div class=\"ts-table-scroll\" role=\"region\"", " tabindex=\"0\"><table><caption>", "</caption><thead><tr><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></tr></thead><!--$-->", "<!--/--></table></div></div>"],
  _tmpl$10 = ["<th", " scope=\"col\" class=\"ts-data-table-selection\">", "</th>"],
  _tmpl$11 = ["<span", " class=\"ts-data-table-sort-label\">", "</span>"],
  _tmpl$12 = ["<span", " class=\"ts-data-table-sort-indicator\" aria-hidden=\"true\"></span>"],
  _tmpl$13 = ["<button", " type=\"button\" class=\"ts-data-table-sort\">", "</button>"],
  _tmpl$14 = ["<th", " scope=\"col\"", ">", "</th>"],
  _tmpl$15 = ["<tbody", "><tr><td", ">", "</td></tr></tbody>"],
  _tmpl$16 = ["<tr", " class=\"ts-data-table-group\"><th scope=\"rowgroup\"", ">", "</th></tr>"],
  _tmpl$17 = ["<tbody", "><!--$-->", "<!--/--><!--$-->", "<!--/--></tbody>"],
  _tmpl$18 = ["<span", " class=\"ts-badge\"", ">", "</span>"],
  _tmpl$19 = ["<p", ">", "</p>"],
  _tmpl$20 = ["<div", " class=\"ts-panel-actions\">", "</div>"],
  _tmpl$21 = ["<header", " class=\"ts-panel-header\"><div><!--$-->", "<!--/--><!--$-->", "<!--/--></div><!--$-->", "<!--/--></header>"],
  _tmpl$22 = ["<section", " class=\"ts-panel\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--></section>"],
  _tmpl$23 = ["<section", " class=\"ts-empty-state\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></section>"],
  _tmpl$24 = ["<div", " class=\"ts-view-state-message\"", "><strong>", "</strong><!--$-->", "<!--/--></div>"],
  _tmpl$25 = ["<button", " type=\"button\">", "</button>"],
  _tmpl$26 = ["<div", " class=\"ts-view-state-skeleton\" aria-hidden=\"true\"></div>"],
  _tmpl$27 = ["<div", " class=\"ts-view-state-content\">", "</div>"],
  _tmpl$28 = ["<div", " class=\"ts-view-state\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></div>"];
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
  return _$ssr(_tmpl$, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.label, true), false), _$ssrAttribute("checked", props.checked, true), _$ssrAttribute("disabled", props.disabled, true));
}
function DataRow(props) {
  const detail = createMemo(() => props.getRowDetail?.(props.entry.row));
  const available = () => hasContent(detail());
  const open = () => available() && props.expanded.has(props.entry.id);
  const detailId = () => `${props.tableId}-detail-${props.entry.index}`;
  return [_$ssr(_tmpl$6, _$ssrHydrationKey(), _$escape(_$createComponent(Show, {
    get when() {
      return props.selection;
    },
    get children() {
      return _$ssr(_tmpl$2, _$ssrHydrationKey(), _$escape(_$createComponent(SelectionCheckbox, {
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
      })));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.getRowDetail;
    },
    get children() {
      return _$ssr(_tmpl$4, _$ssrHydrationKey(), _$escape(_$createComponent(Show, {
        get when() {
          return available();
        },
        get children() {
          return _$ssr(_tmpl$3, _$ssrHydrationKey(), `${_$escape(props.detailLabel, true)}: ${_$escape(props.entry.label, true)}`, _$ssrAttribute("aria-expanded", _$escape(open(), true), false) + _$ssrAttribute("aria-controls", _$escape(detailId(), true), false), _$escape(props.detailLabel));
        }
      })));
    }
  })), _$escape(_$createComponent(For, {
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
        return column.render ? column.render(props.entry.row) : String(props.entry.values[index()] ?? '');
      }
    })
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.getRowActions;
    },
    get children() {
      return _$ssr(_tmpl$5, _$ssrHydrationKey(), _$escape(props.getRowActions?.(props.entry.row, String(props.entry.label))));
    }
  }))), _$createComponent(Show, {
    get when() {
      return available();
    },
    get children() {
      return _$ssr(_tmpl$7, _$ssrHydrationKey() + _$ssrAttribute("id", _$escape(detailId(), true), false), _$ssrAttribute("hidden", !open(), true), _$ssrAttribute("colspan", _$escape(props.span, true), false), _$escape(_$createComponent(Show, {
        get when() {
          return open();
        },
        get children() {
          return detail();
        }
      })));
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
  return _$ssr(_tmpl$1, _$ssrHydrationKey(), _$ssrAttribute("data-layout", props.layout === 'fit' ? "fit" : _$escape(undefined, true), false), _$escape(_$createComponent(Show, {
    get when() {
      return props.searchLabel;
    },
    get children() {
      return _$ssr(_tmpl$8, _$ssrHydrationKey(), _$escape(props.searchLabel), _$ssrAttribute("value", _$escape(props.searchQuery ?? localQuery(), true), false), _$ssrAttribute("readonly", props.searchQuery !== undefined && !props.onSearchChange, true), _$escape(tableSearchCount(count(), props.rows.length, manualSearch())));
    }
  })), _$ssrAttribute("aria-label", _$escape(props.caption, true), false), _$escape(props.caption), _$escape(_$createComponent(Show, {
    get when() {
      return all();
    },
    children: visible => _$ssr(_tmpl$10, _$ssrHydrationKey(), _$escape(_$createComponent(SelectionCheckbox, {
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
    })))
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.getRowDetail;
    },
    get children() {
      return _$ssr(_tmpl$9, _$ssrHydrationKey(), _$escape(detailLabel()));
    }
  })), _$escape(_$createComponent(For, {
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
          return [_$ssr(_tmpl$11, _$ssrHydrationKey(), _$escape(column.label)), _$ssr(_tmpl$12, _$ssrHydrationKey())];
        }
      });
      return _$ssr(_tmpl$14, _$ssrHydrationKey(), _$ssrAttribute("aria-sort", _$escape(direction(), true), false), _$escape(_$createComponent(Show, {
        get when() {
          return _$memo(() => !!column.sortable)() && canSort();
        },
        get fallback() {
          return label();
        },
        get children() {
          return _$ssr(_tmpl$13, _$ssrHydrationKey(), _$escape(label()));
        }
      })));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.getRowActions;
    },
    get children() {
      return _$ssr(_tmpl$0, _$ssrHydrationKey(), _$escape(props.actionsLabel ?? 'Actions'));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return count();
    },
    get fallback() {
      return _$ssr(_tmpl$15, _$ssrHydrationKey(), _$ssrAttribute("colspan", _$escape(span(), true), false), _$escape(props.emptyLabel ?? 'No results'));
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
          return _$ssr(_tmpl$17, _$ssrHydrationKey() + _$ssrAttribute("aria-label", _$escape(section().name, true), false), _$escape(_$createComponent(Show, {
            get when() {
              return section().name !== undefined;
            },
            get children() {
              return _$ssr(_tmpl$16, _$ssrHydrationKey(), _$ssrAttribute("colspan", _$escape(span(), true), false), _$escape(section().name));
            }
          })), _$escape(_$createComponent(For, {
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
          })));
        }
      });
    }
  })));
}
export function Badge(props) {
  return _$ssr(_tmpl$18, _$ssrHydrationKey(), _$ssrAttribute("data-tone", _$escape(props.tone ?? 'neutral', true), false), _$escape(props.children));
}
export function Panel(props) {
  return _$ssr(_tmpl$22, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.title, true), false), _$escape(_$createComponent(Show, {
    get when() {
      return props.title || props.description || hasContent(props.actions);
    },
    get children() {
      return _$ssr(_tmpl$21, _$ssrHydrationKey(), _$escape(_$createComponent(Show, {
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
      })), _$escape(_$createComponent(Show, {
        get when() {
          return props.description;
        },
        get children() {
          return _$ssr(_tmpl$19, _$ssrHydrationKey(), _$escape(props.description));
        }
      })), _$escape(_$createComponent(Show, {
        get when() {
          return hasContent(props.actions);
        },
        get children() {
          return _$ssr(_tmpl$20, _$ssrHydrationKey(), _$escape(props.actions));
        }
      })));
    }
  })), _$escape(props.children));
}
export function EmptyState(props) {
  return _$ssr(_tmpl$23, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.title, true), false), _$escape(_$createComponent(Dynamic, {
    get component() {
      return metricHeadingTag(props.headingLevel);
    },
    get children() {
      return props.title;
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.description;
    },
    get children() {
      return _$ssr(_tmpl$19, _$ssrHydrationKey(), _$escape(props.description));
    }
  })), _$escape(props.action));
}
export function ViewState(props) {
  return _$ssr(_tmpl$28, _$ssrHydrationKey(), _$ssrAttribute("data-state", _$escape(props.state, true), false), _$escape(_$createComponent(Show, {
    get when() {
      return props.state !== 'ready';
    },
    get children() {
      return [_$ssr(_tmpl$24, _$ssrHydrationKey(), _$ssrAttribute("role", props.state === 'error' ? "alert" : "status", false), _$escape(props.title ?? viewTitles[props.state]), _$escape(_$createComponent(Show, {
        get when() {
          return props.description;
        },
        get children() {
          return _$ssr(_tmpl$19, _$ssrHydrationKey(), _$escape(props.description));
        }
      }))), props.action];
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return _$memo(() => props.state === 'error')() && props.onRetry;
    },
    get children() {
      return _$ssr(_tmpl$25, _$ssrHydrationKey(), _$escape(props.retryLabel ?? 'Try again'));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.state === 'loading';
    },
    get children() {
      return _$ssr(_tmpl$26, _$ssrHydrationKey());
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.state === 'ready' || props.state === 'stale';
    },
    get children() {
      return _$ssr(_tmpl$27, _$ssrHydrationKey(), _$escape(props.children));
    }
  })));
}
