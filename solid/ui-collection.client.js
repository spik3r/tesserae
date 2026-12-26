// Generated from solid/ui-collection.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
import { delegateEvents as _$delegateEvents } from "solid-js/web";
import { runHydrationEvents as _$runHydrationEvents } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { setProperty as _$setProperty } from "solid-js/web";
import { setAttribute as _$setAttribute } from "solid-js/web";
import { effect as _$effect } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { getNextElement as _$getNextElement } from "solid-js/web";
import { getNextMarker as _$getNextMarker } from "solid-js/web";
import { insert as _$insert } from "solid-js/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div class=ts-overview><div class=ts-overview-intro><!$><!/><!$><!/></div><!$><!/><div class=ts-overview-content>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class=ts-context-body>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class=ts-context-action>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=ts-context-notice><div class=ts-context-copy><strong></strong><!$><!/></div><!$><!/>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<dl class=ts-summary-strip>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<dd class=ts-summary-description>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=ts-summary-item><dt></dt><dd class=ts-summary-value></dd><!$><!/>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class=ts-record-count>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<details class=ts-record-group><summary class=ts-record-summary><span></span><!$><!/><span class=ts-record-toggle-label aria-hidden=true><span class=ts-record-expand></span><span class=ts-record-collapse></span></span></summary><div class=ts-record-body>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span class=ts-record-secondary>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=ts-record-identity><strong></strong><!$><!/>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div class=ts-detail-grid>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<section class=ts-detail-section><!$><!/><!$><!/>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<button type=button class=ts-button>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<div class=ts-collection-toolbar role=group><!$><!/><!$><!/><!$><!/>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<nav class=ts-pagination><ul><li><button type=button class=ts-button></button></li><!$><!/><li><button type=button class=ts-button>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<li><button type=button class=ts-button>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<li class=ts-pagination-gap aria-hidden=true>…`),
  _tmpl$17 = /*#__PURE__*/_$template(`<ul>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<div class=ts-applied-filters role=group tabindex=-1>`),
  _tmpl$19 = /*#__PURE__*/_$template(`<li><button type=button class="ts-button ts-filter-chip"><span></span><span aria-hidden=true>×`),
  _tmpl$20 = /*#__PURE__*/_$template(`<button type=button class="ts-button ts-filter-clear">`);
import { downloadCollectionCsv, rememberFilterAction, pageLabel, paginationPages, rememberPaginationStep, removeFilterLabel, restoreFilterFocus, restorePaginationFocus, toggleRecordGroups } from '../common/ui-collection.js';
import { children, createEffect, createMemo, For, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { navigationKeys as keysByOccurrence } from '../common/ui-layout.js';
import { metricHeadingTag } from '../common/validation.js';
export function OverviewLayout(props) {
  return (() => {
    var _el$ = _$getNextElement(_tmpl$),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      [_el$4, _co$] = _$getNextMarker(_el$3.nextSibling),
      _el$5 = _el$4.nextSibling,
      [_el$6, _co$2] = _$getNextMarker(_el$5.nextSibling),
      _el$8 = _el$2.nextSibling,
      [_el$9, _co$3] = _$getNextMarker(_el$8.nextSibling),
      _el$7 = _el$9.nextSibling;
    _$insert(_el$2, () => props.header, _el$4, _co$);
    _$insert(_el$2, () => props.summary, _el$6, _co$2);
    _$insert(_el$, () => props.context, _el$9, _co$3);
    _$insert(_el$7, () => props.children);
    return _el$;
  })();
}
export function ContextNotice(props) {
  const body = children(() => props.children);
  const action = children(() => props.action);
  return (() => {
    var _el$0 = _$getNextElement(_tmpl$4),
      _el$1 = _el$0.firstChild,
      _el$10 = _el$1.firstChild,
      _el$12 = _el$10.nextSibling,
      [_el$13, _co$4] = _$getNextMarker(_el$12.nextSibling),
      _el$15 = _el$1.nextSibling,
      [_el$16, _co$5] = _$getNextMarker(_el$15.nextSibling);
    _$insert(_el$10, () => props.title);
    _$insert(_el$1, _$createComponent(Show, {
      get when() {
        return body() != null;
      },
      get children() {
        var _el$11 = _$getNextElement(_tmpl$2);
        _$insert(_el$11, body);
        return _el$11;
      }
    }), _el$13, _co$4);
    _$insert(_el$0, _$createComponent(Show, {
      get when() {
        return action() != null;
      },
      get children() {
        var _el$14 = _$getNextElement(_tmpl$3);
        _$insert(_el$14, action);
        return _el$14;
      }
    }), _el$16, _co$5);
    _$effect(() => _$setAttribute(_el$0, "data-notice-tone", props.tone ?? 'info'));
    return _el$0;
  })();
}
export function SummaryStrip(props) {
  return (() => {
    var _el$17 = _$getNextElement(_tmpl$5);
    _$insert(_el$17, _$createComponent(For, {
      get each() {
        return props.items;
      },
      children: item => (() => {
        var _el$18 = _$getNextElement(_tmpl$7),
          _el$19 = _el$18.firstChild,
          _el$20 = _el$19.nextSibling,
          _el$22 = _el$20.nextSibling,
          [_el$23, _co$6] = _$getNextMarker(_el$22.nextSibling);
        _$insert(_el$19, () => item.label);
        _$insert(_el$20, () => item.value);
        _$insert(_el$18, _$createComponent(Show, {
          get when() {
            return item.description;
          },
          get children() {
            var _el$21 = _$getNextElement(_tmpl$6);
            _$insert(_el$21, () => item.description);
            return _el$21;
          }
        }), _el$23, _co$6);
        return _el$18;
      })()
    }));
    _$effect(() => _$setAttribute(_el$17, "aria-label", props.label));
    return _el$17;
  })();
}
export function RecordGroup(props) {
  const initialOpen = props.defaultOpen ?? false;
  return (() => {
    var _el$24 = _$getNextElement(_tmpl$9),
      _el$25 = _el$24.firstChild,
      _el$26 = _el$25.firstChild,
      _el$31 = _el$26.nextSibling,
      [_el$32, _co$7] = _$getNextMarker(_el$31.nextSibling),
      _el$28 = _el$32.nextSibling,
      _el$29 = _el$28.firstChild,
      _el$30 = _el$29.nextSibling,
      _el$33 = _el$25.nextSibling;
    _$setProperty(_el$24, "open", initialOpen);
    _$insert(_el$26, () => props.title);
    _$insert(_el$25, _$createComponent(Show, {
      get when() {
        return props.countLabel;
      },
      get children() {
        var _el$27 = _$getNextElement(_tmpl$8);
        _$insert(_el$27, () => props.countLabel);
        return _el$27;
      }
    }), _el$32, _co$7);
    _$insert(_el$29, () => props.expandLabel ?? 'Expand');
    _$insert(_el$30, () => props.collapseLabel ?? 'Collapse');
    _$insert(_el$33, () => props.children);
    return _el$24;
  })();
}
export function RecordIdentity(props) {
  return (() => {
    var _el$34 = _$getNextElement(_tmpl$1),
      _el$35 = _el$34.firstChild,
      _el$37 = _el$35.nextSibling,
      [_el$38, _co$8] = _$getNextMarker(_el$37.nextSibling);
    _$insert(_el$35, () => props.title);
    _$insert(_el$34, _$createComponent(Show, {
      get when() {
        return props.secondary;
      },
      get children() {
        var _el$36 = _$getNextElement(_tmpl$0);
        _$insert(_el$36, () => props.secondary);
        return _el$36;
      }
    }), _el$38, _co$8);
    return _el$34;
  })();
}
export function DetailGrid(props) {
  const sectionsByKey = createMemo(() => new Map(keysByOccurrence(props.sections, section => section.id).map(({
    key,
    item
  }) => [key, item])));
  return (() => {
    var _el$39 = _$getNextElement(_tmpl$10);
    _$insert(_el$39, _$createComponent(For, {
      get each() {
        return [...sectionsByKey().keys()];
      },
      children: key => {
        // Keep the last section readable until the keyed list disposes it.
        const item = createMemo(previous => sectionsByKey().get(key) ?? previous);
        return (() => {
          var _el$40 = _$getNextElement(_tmpl$11),
            _el$41 = _el$40.firstChild,
            [_el$42, _co$9] = _$getNextMarker(_el$41.nextSibling),
            _el$43 = _el$42.nextSibling,
            [_el$44, _co$0] = _$getNextMarker(_el$43.nextSibling);
          _$insert(_el$40, _$createComponent(Dynamic, {
            get component() {
              return metricHeadingTag(props.headingLevel);
            },
            "class": "ts-detail-heading",
            get children() {
              return item().title;
            }
          }), _el$42, _co$9);
          _$insert(_el$40, () => item().content, _el$44, _co$0);
          return _el$40;
        })();
      }
    }));
    return _el$39;
  })();
}
export { createCollectionCsv } from '../common/ui-collection.js';
export function CollectionToolbar(props) {
  return (() => {
    var _el$45 = _$getNextElement(_tmpl$13),
      _el$47 = _el$45.firstChild,
      [_el$48, _co$1] = _$getNextMarker(_el$47.nextSibling),
      _el$49 = _el$48.nextSibling,
      [_el$50, _co$10] = _$getNextMarker(_el$49.nextSibling),
      _el$51 = _el$50.nextSibling,
      [_el$52, _co$11] = _$getNextMarker(_el$51.nextSibling);
    _$insert(_el$45, _$createComponent(Show, {
      get when() {
        return props.groupsId;
      },
      children: id => [(() => {
        var _el$53 = _$getNextElement(_tmpl$12);
        _el$53.$$click = event => toggleRecordGroups(event.currentTarget, id(), true);
        _$insert(_el$53, () => props.expandLabel ?? 'Expand all');
        _$effect(() => _$setAttribute(_el$53, "aria-controls", id()));
        _$runHydrationEvents();
        return _el$53;
      })(), (() => {
        var _el$54 = _$getNextElement(_tmpl$12);
        _el$54.$$click = event => toggleRecordGroups(event.currentTarget, id(), false);
        _$insert(_el$54, () => props.collapseLabel ?? 'Collapse all');
        _$effect(() => _$setAttribute(_el$54, "aria-controls", id()));
        _$runHydrationEvents();
        return _el$54;
      })()]
    }), _el$48, _co$1);
    _$insert(_el$45, _$createComponent(Show, {
      get when() {
        return props.csv;
      },
      children: csv => (() => {
        var _el$55 = _$getNextElement(_tmpl$12);
        _el$55.$$click = event => downloadCollectionCsv(event.currentTarget, csv());
        _$insert(_el$55, () => props.csvLabel ?? 'Download CSV');
        _$runHydrationEvents();
        return _el$55;
      })()
    }), _el$50, _co$10);
    _$insert(_el$45, _$createComponent(Show, {
      get when() {
        return props.print;
      },
      get children() {
        var _el$46 = _$getNextElement(_tmpl$12);
        _el$46.$$click = event => event.currentTarget.ownerDocument.defaultView.print();
        _$insert(_el$46, () => props.printLabel ?? 'Print / Save as PDF');
        _$runHydrationEvents();
        return _el$46;
      }
    }), _el$52, _co$11);
    _$effect(() => _$setAttribute(_el$45, "aria-label", props.label ?? 'Collection actions'));
    return _el$45;
  })();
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
    children: active => (() => {
      var _el$56 = _$getNextElement(_tmpl$14),
        _el$57 = _el$56.firstChild,
        _el$58 = _el$57.firstChild,
        _el$59 = _el$58.firstChild,
        _el$62 = _el$58.nextSibling,
        [_el$63, _co$12] = _$getNextMarker(_el$62.nextSibling),
        _el$60 = _el$63.nextSibling,
        _el$61 = _el$60.firstChild;
      _el$59.addEventListener("blur", cancelStepFocus);
      _el$59.$$click = event => step(event, active().current - 1);
      _$insert(_el$59, () => props.previousLabel ?? 'Previous');
      _$insert(_el$57, _$createComponent(For, {
        get each() {
          return active().pages;
        },
        children: destination => _$createComponent(Show, {
          when: destination !== null,
          get fallback() {
            return _$getNextElement(_tmpl$16);
          },
          get children() {
            var _el$64 = _$getNextElement(_tmpl$15),
              _el$65 = _el$64.firstChild;
            _el$65.$$click = () => select(destination);
            _$insert(_el$65, destination);
            _$effect(_p$ => {
              var _v$4 = (props.getPageLabel ?? pageLabel)(destination),
                _v$5 = destination === active().current ? 'page' : undefined;
              _v$4 !== _p$.e && _$setAttribute(_el$65, "aria-label", _p$.e = _v$4);
              _v$5 !== _p$.t && _$setAttribute(_el$65, "aria-current", _p$.t = _v$5);
              return _p$;
            }, {
              e: undefined,
              t: undefined
            });
            _$runHydrationEvents();
            return _el$64;
          }
        })
      }), _el$63, _co$12);
      _el$61.addEventListener("blur", cancelStepFocus);
      _el$61.$$click = event => step(event, active().current + 1);
      _$insert(_el$61, () => props.nextLabel ?? 'Next');
      _$effect(_p$ => {
        var _v$ = props.label ?? 'Pagination',
          _v$2 = active().current === 1,
          _v$3 = active().current === props.totalPages;
        _v$ !== _p$.e && _$setAttribute(_el$56, "aria-label", _p$.e = _v$);
        _v$2 !== _p$.t && _$setProperty(_el$59, "disabled", _p$.t = _v$2);
        _v$3 !== _p$.a && _$setProperty(_el$61, "disabled", _p$.a = _v$3);
        return _p$;
      }, {
        e: undefined,
        t: undefined,
        a: undefined
      });
      _$runHydrationEvents();
      return _el$56;
    })()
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
  return (() => {
    var _el$67 = _$getNextElement(_tmpl$18);
    _$insert(_el$67, _$createComponent(Show, {
      get when() {
        return props.items.length;
      },
      get children() {
        return [(() => {
          var _el$68 = _$getNextElement(_tmpl$17);
          _$insert(_el$68, _$createComponent(For, {
            get each() {
              return [...filters().keys()];
            },
            children: id => (() => {
              var _el$69 = _$getNextElement(_tmpl$19),
                _el$70 = _el$69.firstChild,
                _el$71 = _el$70.firstChild;
              _el$70.addEventListener("blur", cancelFocus);
              _el$70.$$click = event => {
                pendingFocus = rememberFilterAction(event.currentTarget, props.items, true, id);
                props.onRemove(id);
              };
              _$insert(_el$71, () => filters().get(id).label);
              _$effect(() => _$setAttribute(_el$70, "aria-label", (props.getRemoveLabel ?? removeFilterLabel)(filters().get(id))));
              _$runHydrationEvents();
              return _el$69;
            })()
          }));
          return _el$68;
        })(), _$createComponent(Show, {
          get when() {
            return props.onClear;
          },
          children: clear => (() => {
            var _el$72 = _$getNextElement(_tmpl$20);
            _el$72.addEventListener("blur", cancelFocus);
            _el$72.$$click = event => {
              pendingFocus = rememberFilterAction(event.currentTarget, props.items, false);
              clear()();
            };
            _$insert(_el$72, () => props.clearLabel ?? 'Clear all');
            _$runHydrationEvents();
            return _el$72;
          })()
        })];
      }
    }));
    _$effect(() => _$setAttribute(_el$67, "aria-label", props.label ?? 'Applied filters'));
    return _el$67;
  })();
}
_$delegateEvents(["click"]);
