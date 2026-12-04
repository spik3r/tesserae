// Generated from solid/ui-data.jsx by node solid/build.mjs.
import { memo as _$memo } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { ssr as _$ssr } from "solid-js/web";
import { ssrAttribute as _$ssrAttribute } from "solid-js/web";
import { escape as _$escape } from "solid-js/web";
import { ssrHydrationKey as _$ssrHydrationKey } from "solid-js/web";
var _tmpl$ = ["<button", " type=\"button\" class=\"ts-data-table-detail-toggle\" aria-label=\"", "\"", ">", "</button>"],
  _tmpl$2 = ["<td", " class=\"ts-data-table-disclosure\">", "</td>"],
  _tmpl$3 = ["<td", " class=\"ts-data-table-actions\">", "</td>"],
  _tmpl$4 = ["<tr", "><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></tr>"],
  _tmpl$5 = ["<tr", " class=\"ts-data-table-detail-row\"", "><td", " class=\"ts-data-table-detail\">", "</td></tr>"],
  _tmpl$6 = ["<div", " class=\"ts-data-table-tools\"><label><!--$-->", "<!--/--><input type=\"search\"", "", "></label><output class=\"ts-data-table-count\">", "</output></div>"],
  _tmpl$7 = ["<th", " scope=\"col\" class=\"ts-data-table-disclosure\">", "</th>"],
  _tmpl$8 = ["<th", " scope=\"col\" class=\"ts-data-table-actions\">", "</th>"],
  _tmpl$9 = ["<div", " class=\"ts-data-table\"", "><!--$-->", "<!--/--><div class=\"ts-table-scroll\" role=\"region\"", " tabindex=\"0\"><table><caption>", "</caption><thead><tr><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></tr></thead><!--$-->", "<!--/--></table></div></div>"],
  _tmpl$0 = ["<button", " type=\"button\" class=\"ts-data-table-sort\">", "</button>"],
  _tmpl$1 = ["<th", " scope=\"col\"", ">", "</th>"],
  _tmpl$10 = ["<tbody", "><tr><td", ">", "</td></tr></tbody>"],
  _tmpl$11 = ["<tr", " class=\"ts-data-table-group\"><th scope=\"rowgroup\"", ">", "</th></tr>"],
  _tmpl$12 = ["<tbody", "><!--$-->", "<!--/--><!--$-->", "<!--/--></tbody>"],
  _tmpl$13 = ["<span", " class=\"ts-badge\"", ">", "</span>"],
  _tmpl$14 = ["<p", ">", "</p>"],
  _tmpl$15 = ["<div", " class=\"ts-panel-actions\">", "</div>"],
  _tmpl$16 = ["<header", " class=\"ts-panel-header\"><div><!--$-->", "<!--/--><!--$-->", "<!--/--></div><!--$-->", "<!--/--></header>"],
  _tmpl$17 = ["<section", " class=\"ts-panel\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--></section>"],
  _tmpl$18 = ["<section", " class=\"ts-empty-state\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></section>"],
  _tmpl$19 = ["<div", " class=\"ts-view-state-message\"", "><strong>", "</strong><!--$-->", "<!--/--></div>"],
  _tmpl$20 = ["<button", " type=\"button\">", "</button>"],
  _tmpl$21 = ["<div", " class=\"ts-view-state-skeleton\" aria-hidden=\"true\"></div>"],
  _tmpl$22 = ["<div", " class=\"ts-view-state-content\">", "</div>"],
  _tmpl$23 = ["<div", " class=\"ts-view-state\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></div>"];
import { createMemo, createSignal, For, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { metricHeadingTag } from '../common/validation.js';
import { activeTableSort, hasContent, nextSort, tableEntries, tableSearchCount, tableSections, toggleDetail, viewTitles } from '../common/ui-data.js';
function DataRow(props) {
  const detail = createMemo(() => props.getRowDetail?.(props.entry.row));
  const available = () => hasContent(detail());
  const open = () => available() && props.expanded.has(props.entry.id);
  const detailId = () => `${props.tableId}-detail-${props.entry.index}`;
  return [_$ssr(_tmpl$4, _$ssrHydrationKey(), _$escape(_$createComponent(Show, {
    get when() {
      return props.getRowDetail;
    },
    get children() {
      return _$ssr(_tmpl$2, _$ssrHydrationKey(), _$escape(_$createComponent(Show, {
        get when() {
          return available();
        },
        get children() {
          return _$ssr(_tmpl$, _$ssrHydrationKey(), `${_$escape(props.detailLabel, true)}: ${_$escape(props.entry.label, true)}`, _$ssrAttribute("aria-expanded", _$escape(open(), true), false) + _$ssrAttribute("aria-controls", _$escape(detailId(), true), false), _$escape(props.detailLabel));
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
      return _$ssr(_tmpl$3, _$ssrHydrationKey(), _$escape(props.getRowActions?.(props.entry.row, String(props.entry.label))));
    }
  }))), _$createComponent(Show, {
    get when() {
      return available();
    },
    get children() {
      return _$ssr(_tmpl$5, _$ssrHydrationKey() + _$ssrAttribute("id", _$escape(detailId(), true), false), _$ssrAttribute("hidden", !open(), true), _$ssrAttribute("colspan", _$escape(props.span, true), false), _$escape(_$createComponent(Show, {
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
  const count = createMemo(() => sections().reduce((total, section) => total + section.rows.length, 0));
  const span = () => props.columns.length + Number(!!props.getRowDetail) + Number(!!props.getRowActions);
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
  return _$ssr(_tmpl$9, _$ssrHydrationKey(), _$ssrAttribute("data-layout", props.layout === 'fit' ? "fit" : _$escape(undefined, true), false), _$escape(_$createComponent(Show, {
    get when() {
      return props.searchLabel;
    },
    get children() {
      return _$ssr(_tmpl$6, _$ssrHydrationKey(), _$escape(props.searchLabel), _$ssrAttribute("value", _$escape(props.searchQuery ?? localQuery(), true), false), _$ssrAttribute("readonly", props.searchQuery !== undefined && !props.onSearchChange, true), _$escape(tableSearchCount(count(), props.rows.length, manualSearch())));
    }
  })), _$ssrAttribute("aria-label", _$escape(props.caption, true), false), _$escape(props.caption), _$escape(_$createComponent(Show, {
    get when() {
      return props.getRowDetail;
    },
    get children() {
      return _$ssr(_tmpl$7, _$ssrHydrationKey(), _$escape(detailLabel()));
    }
  })), _$escape(_$createComponent(For, {
    get each() {
      return props.columns;
    },
    children: column => _$ssr(_tmpl$1, _$ssrHydrationKey(), _$ssrAttribute("aria-sort", column.sortable && sort()?.id === column.id ? _$escape(sort().direction, true) : _$escape(undefined, true), false), _$escape(_$createComponent(Show, {
      get when() {
        return _$memo(() => !!column.sortable)() && canSort();
      },
      get fallback() {
        return column.label;
      },
      get children() {
        return _$ssr(_tmpl$0, _$ssrHydrationKey(), _$escape(column.label));
      }
    })))
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.getRowActions;
    },
    get children() {
      return _$ssr(_tmpl$8, _$ssrHydrationKey(), _$escape(props.actionsLabel ?? 'Actions'));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return count();
    },
    get fallback() {
      return _$ssr(_tmpl$10, _$ssrHydrationKey(), _$ssrAttribute("colspan", _$escape(span(), true), false), _$escape(props.emptyLabel ?? 'No results'));
    },
    get children() {
      return _$createComponent(Index, {
        get each() {
          return sections();
        },
        children: section => _$ssr(_tmpl$12, _$ssrHydrationKey() + _$ssrAttribute("aria-label", _$escape(section().name, true), false), _$escape(_$createComponent(Show, {
          get when() {
            return section().name !== undefined;
          },
          get children() {
            return _$ssr(_tmpl$11, _$ssrHydrationKey(), _$ssrAttribute("colspan", _$escape(span(), true), false), _$escape(section().name));
          }
        })), _$escape(_$createComponent(For, {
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
            get getRowActions() {
              return props.getRowActions;
            },
            get expanded() {
              return expanded();
            },
            onToggle: id => setExpanded(current => toggleDetail(current, id))
          })
        })))
      });
    }
  })));
}
export function Badge(props) {
  return _$ssr(_tmpl$13, _$ssrHydrationKey(), _$ssrAttribute("data-tone", _$escape(props.tone ?? 'neutral', true), false), _$escape(props.children));
}
export function Panel(props) {
  return _$ssr(_tmpl$17, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.title, true), false), _$escape(_$createComponent(Show, {
    get when() {
      return props.title || props.description || hasContent(props.actions);
    },
    get children() {
      return _$ssr(_tmpl$16, _$ssrHydrationKey(), _$escape(_$createComponent(Show, {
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
          return _$ssr(_tmpl$14, _$ssrHydrationKey(), _$escape(props.description));
        }
      })), _$escape(_$createComponent(Show, {
        get when() {
          return hasContent(props.actions);
        },
        get children() {
          return _$ssr(_tmpl$15, _$ssrHydrationKey(), _$escape(props.actions));
        }
      })));
    }
  })), _$escape(props.children));
}
export function EmptyState(props) {
  return _$ssr(_tmpl$18, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.title, true), false), _$escape(_$createComponent(Dynamic, {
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
      return _$ssr(_tmpl$14, _$ssrHydrationKey(), _$escape(props.description));
    }
  })), _$escape(props.action));
}
export function ViewState(props) {
  return _$ssr(_tmpl$23, _$ssrHydrationKey(), _$ssrAttribute("data-state", _$escape(props.state, true), false), _$escape(_$createComponent(Show, {
    get when() {
      return props.state !== 'ready';
    },
    get children() {
      return [_$ssr(_tmpl$19, _$ssrHydrationKey(), _$ssrAttribute("role", props.state === 'error' ? "alert" : "status", false), _$escape(props.title ?? viewTitles[props.state]), _$escape(_$createComponent(Show, {
        get when() {
          return props.description;
        },
        get children() {
          return _$ssr(_tmpl$14, _$ssrHydrationKey(), _$escape(props.description));
        }
      }))), props.action];
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return _$memo(() => props.state === 'error')() && props.onRetry;
    },
    get children() {
      return _$ssr(_tmpl$20, _$ssrHydrationKey(), _$escape(props.retryLabel ?? 'Try again'));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.state === 'loading';
    },
    get children() {
      return _$ssr(_tmpl$21, _$ssrHydrationKey());
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.state === 'ready' || props.state === 'stale';
    },
    get children() {
      return _$ssr(_tmpl$22, _$ssrHydrationKey(), _$escape(props.children));
    }
  })));
}
