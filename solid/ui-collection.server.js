// Generated from solid/ui-collection.jsx by node solid/build.mjs.
import { createComponent as _$createComponent } from "solid-js/web";
import { ssrAttribute as _$ssrAttribute } from "solid-js/web";
import { ssr as _$ssr } from "solid-js/web";
import { escape as _$escape } from "solid-js/web";
import { ssrHydrationKey as _$ssrHydrationKey } from "solid-js/web";
var _tmpl$ = ["<div", " class=\"ts-overview\"><div class=\"ts-overview-intro\"><!--$-->", "<!--/--><!--$-->", "<!--/--></div><!--$-->", "<!--/--><div class=\"ts-overview-content\">", "</div></div>"],
  _tmpl$2 = ["<div", " class=\"ts-context-body\">", "</div>"],
  _tmpl$3 = ["<div", " class=\"ts-context-action\">", "</div>"],
  _tmpl$4 = ["<div", " class=\"ts-context-notice\"", "><div class=\"ts-context-copy\"><strong>", "</strong><!--$-->", "<!--/--></div><!--$-->", "<!--/--></div>"],
  _tmpl$5 = ["<dl", " class=\"ts-summary-strip\"", ">", "</dl>"],
  _tmpl$6 = ["<dd", " class=\"ts-summary-description\">", "</dd>"],
  _tmpl$7 = ["<div", " class=\"ts-summary-item\"><dt>", "</dt><dd class=\"ts-summary-value\">", "</dd><!--$-->", "<!--/--></div>"],
  _tmpl$8 = ["<span", " class=\"ts-record-count\">", "</span>"],
  _tmpl$9 = ["<details", " class=\"ts-record-group\"", "><summary class=\"ts-record-summary\"><span>", "</span><!--$-->", "<!--/--><span class=\"ts-record-toggle-label\" aria-hidden=\"true\"><span class=\"ts-record-expand\">", "</span><span class=\"ts-record-collapse\">", "</span></span></summary><div class=\"ts-record-body\">", "</div></details>"],
  _tmpl$0 = ["<span", " class=\"ts-record-secondary\">", "</span>"],
  _tmpl$1 = ["<span", " class=\"ts-record-identity\"><strong>", "</strong><!--$-->", "<!--/--></span>"],
  _tmpl$10 = ["<div", " class=\"ts-detail-grid\">", "</div>"],
  _tmpl$11 = ["<section", " class=\"ts-detail-section\"><!--$-->", "<!--/--><!--$-->", "<!--/--></section>"],
  _tmpl$12 = ["<button", " type=\"button\" class=\"ts-button\">", "</button>"],
  _tmpl$13 = ["<div", " class=\"ts-collection-toolbar\" role=\"group\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></div>"],
  _tmpl$14 = ["<button", " type=\"button\" class=\"ts-button\"", ">", "</button>"],
  _tmpl$15 = ["<nav", " class=\"ts-pagination\"", "><ul><li><button type=\"button\" class=\"ts-button\"", ">", "</button></li><!--$-->", "<!--/--><li><button type=\"button\" class=\"ts-button\"", ">", "</button></li></ul></nav>"],
  _tmpl$16 = ["<li", "><button type=\"button\" class=\"ts-button\"", ">", "</button></li>"],
  _tmpl$17 = ["<li", " class=\"ts-pagination-gap\" aria-hidden=\"true\">\u2026</li>"],
  _tmpl$18 = ["<ul", ">", "</ul>"],
  _tmpl$19 = ["<div", " class=\"ts-applied-filters\" role=\"group\"", " tabindex=\"-1\">", "</div>"],
  _tmpl$20 = ["<li", "><button type=\"button\" class=\"ts-button ts-filter-chip\"", "><span>", "</span><span aria-hidden=\"true\">\xD7</span></button></li>"],
  _tmpl$21 = ["<button", " type=\"button\" class=\"ts-button ts-filter-clear\">", "</button>"];
import { downloadCollectionCsv, rememberFilterAction, pageLabel, paginationPages, rememberPaginationStep, removeFilterLabel, restoreFilterFocus, restorePaginationFocus, toggleRecordGroups } from '../common/ui-collection.js';
import { children, createEffect, createMemo, For, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { navigationKeys as keysByOccurrence } from '../common/ui-layout.js';
import { metricHeadingTag } from '../common/validation.js';
export function OverviewLayout(props) {
  return _$ssr(_tmpl$, _$ssrHydrationKey(), _$escape(props.header), _$escape(props.summary), _$escape(props.context), _$escape(props.children));
}
export function ContextNotice(props) {
  const body = children(() => props.children);
  const action = children(() => props.action);
  return _$ssr(_tmpl$4, _$ssrHydrationKey(), _$ssrAttribute("data-notice-tone", _$escape(props.tone ?? 'info', true), false), _$escape(props.title), _$escape(_$createComponent(Show, {
    get when() {
      return body() != null;
    },
    get children() {
      return _$ssr(_tmpl$2, _$ssrHydrationKey(), _$escape(body()));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return action() != null;
    },
    get children() {
      return _$ssr(_tmpl$3, _$ssrHydrationKey(), _$escape(action()));
    }
  })));
}
export function SummaryStrip(props) {
  return _$ssr(_tmpl$5, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.label, true), false), _$escape(_$createComponent(For, {
    get each() {
      return props.items;
    },
    children: item => _$ssr(_tmpl$7, _$ssrHydrationKey(), _$escape(item.label), _$escape(item.value), _$escape(_$createComponent(Show, {
      get when() {
        return item.description;
      },
      get children() {
        return _$ssr(_tmpl$6, _$ssrHydrationKey(), _$escape(item.description));
      }
    })))
  })));
}
export function RecordGroup(props) {
  const initialOpen = props.defaultOpen ?? false;
  return _$ssr(_tmpl$9, _$ssrHydrationKey(), _$ssrAttribute("open", initialOpen, true), _$escape(props.title), _$escape(_$createComponent(Show, {
    get when() {
      return props.countLabel;
    },
    get children() {
      return _$ssr(_tmpl$8, _$ssrHydrationKey(), _$escape(props.countLabel));
    }
  })), _$escape(props.expandLabel ?? 'Expand'), _$escape(props.collapseLabel ?? 'Collapse'), _$escape(props.children));
}
export function RecordIdentity(props) {
  return _$ssr(_tmpl$1, _$ssrHydrationKey(), _$escape(props.title), _$escape(_$createComponent(Show, {
    get when() {
      return props.secondary;
    },
    get children() {
      return _$ssr(_tmpl$0, _$ssrHydrationKey(), _$escape(props.secondary));
    }
  })));
}
export function DetailGrid(props) {
  const sectionsByKey = createMemo(() => new Map(keysByOccurrence(props.sections, section => section.id).map(({
    key,
    item
  }) => [key, item])));
  return _$ssr(_tmpl$10, _$ssrHydrationKey(), _$escape(_$createComponent(For, {
    get each() {
      return [...sectionsByKey().keys()];
    },
    children: key => {
      // Keep the last section readable until the keyed list disposes it.
      const item = createMemo(previous => sectionsByKey().get(key) ?? previous);
      return _$ssr(_tmpl$11, _$ssrHydrationKey(), _$escape(_$createComponent(Dynamic, {
        get component() {
          return metricHeadingTag(props.headingLevel);
        },
        "class": "ts-detail-heading",
        get children() {
          return item().title;
        }
      })), _$escape(item().content));
    }
  })));
}
export { createCollectionCsv } from '../common/ui-collection.js';
export function CollectionToolbar(props) {
  return _$ssr(_tmpl$13, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.label ?? 'Collection actions', true), false), _$escape(_$createComponent(Show, {
    get when() {
      return props.groupsId;
    },
    children: id => [_$ssr(_tmpl$14, _$ssrHydrationKey(), _$ssrAttribute("aria-controls", _$escape(id(), true), false), _$escape(props.expandLabel ?? 'Expand all')), _$ssr(_tmpl$14, _$ssrHydrationKey(), _$ssrAttribute("aria-controls", _$escape(id(), true), false), _$escape(props.collapseLabel ?? 'Collapse all'))]
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.csv;
    },
    children: csv => _$ssr(_tmpl$12, _$ssrHydrationKey(), _$escape(props.csvLabel ?? 'Download CSV'))
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.print;
    },
    get children() {
      return _$ssr(_tmpl$12, _$ssrHydrationKey(), _$escape(props.printLabel ?? 'Print / Save as PDF'));
    }
  })));
}
export function Pagination(props) {
  const model = createMemo(() => paginationPages(props.page, props.totalPages));
  let pendingFocus;
  createEffect(() => {
    pendingFocus = restorePaginationFocus(pendingFocus, model()?.current, props.totalPages);
  });
  function select(destination) {
    if (destination !== model().current) props.onPageChange(destination);
  }
  function step(event, destination) {
    pendingFocus = rememberPaginationStep(event.currentTarget, model().current, destination);
    select(destination);
  }
  function cancelStepFocus(event) {
    if (!event.currentTarget.disabled) pendingFocus = null;
  }
  return _$createComponent(Show, {
    get when() {
      return model();
    },
    children: active => _$ssr(_tmpl$15, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.label ?? 'Pagination', true), false), _$ssrAttribute("disabled", active().current === 1, true), _$escape(props.previousLabel ?? 'Previous'), _$escape(_$createComponent(For, {
      get each() {
        return active().pages;
      },
      children: destination => _$createComponent(Show, {
        when: destination !== null,
        get fallback() {
          return _$ssr(_tmpl$17, _$ssrHydrationKey());
        },
        get children() {
          return _$ssr(_tmpl$16, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape((props.getPageLabel ?? pageLabel)(destination), true), false) + _$ssrAttribute("aria-current", destination === active().current ? "page" : _$escape(undefined, true), false), _$escape(destination));
        }
      })
    })), _$ssrAttribute("disabled", active().current === props.totalPages, true), _$escape(props.nextLabel ?? 'Next'))
  });
}
export function AppliedFilters(props) {
  const filters = createMemo(() => new Map(props.items.map(item => [item.id, item])));
  let pendingFocus;
  createEffect(() => {
    pendingFocus = restoreFilterFocus(pendingFocus, props.items);
  });
  function cancelFocus(event) {
    // An intentional blur can have no related target (e.g. clicking the body).
    // If the button is still mounted, conservatively cancel the request.
    // Do not cancel a null-target blur after the requested DOM removal.
    if (pendingFocus?.button === event.currentTarget && (event.relatedTarget || event.currentTarget.isConnected)) {
      pendingFocus = null;
    }
  }
  return _$ssr(_tmpl$19, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.label ?? 'Applied filters', true), false), _$escape(_$createComponent(Show, {
    get when() {
      return props.items.length;
    },
    get children() {
      return [_$ssr(_tmpl$18, _$ssrHydrationKey(), _$escape(_$createComponent(For, {
        get each() {
          return [...filters().keys()];
        },
        children: id => _$ssr(_tmpl$20, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape((props.getRemoveLabel ?? removeFilterLabel)(filters().get(id)), true), false), _$escape(filters().get(id).label))
      }))), _$createComponent(Show, {
        get when() {
          return props.onClear;
        },
        children: clear => _$ssr(_tmpl$21, _$ssrHydrationKey(), _$escape(props.clearLabel ?? 'Clear all'))
      })];
    }
  })));
}
