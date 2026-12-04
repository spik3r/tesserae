// Generated from solid/ui-collection.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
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
  _tmpl$9 = /*#__PURE__*/_$template(`<details class=ts-record-group><summary class=ts-record-summary><span></span><!$><!/></summary><div class=ts-record-body>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<span class=ts-record-secondary>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=ts-record-identity><strong></strong><!$><!/>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<div class=ts-detail-grid>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<section class=ts-detail-section><!$><!/><!$><!/>`);
import { children, For, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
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
      _el$28 = _el$26.nextSibling,
      [_el$29, _co$7] = _$getNextMarker(_el$28.nextSibling),
      _el$30 = _el$25.nextSibling;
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
    }), _el$29, _co$7);
    _$insert(_el$30, () => props.children);
    return _el$24;
  })();
}
export function RecordIdentity(props) {
  return (() => {
    var _el$31 = _$getNextElement(_tmpl$1),
      _el$32 = _el$31.firstChild,
      _el$34 = _el$32.nextSibling,
      [_el$35, _co$8] = _$getNextMarker(_el$34.nextSibling);
    _$insert(_el$32, () => props.title);
    _$insert(_el$31, _$createComponent(Show, {
      get when() {
        return props.secondary;
      },
      get children() {
        var _el$33 = _$getNextElement(_tmpl$0);
        _$insert(_el$33, () => props.secondary);
        return _el$33;
      }
    }), _el$35, _co$8);
    return _el$31;
  })();
}
export function DetailGrid(props) {
  return (() => {
    var _el$36 = _$getNextElement(_tmpl$10);
    _$insert(_el$36, _$createComponent(For, {
      get each() {
        return props.sections;
      },
      children: item => (() => {
        var _el$37 = _$getNextElement(_tmpl$11),
          _el$38 = _el$37.firstChild,
          [_el$39, _co$9] = _$getNextMarker(_el$38.nextSibling),
          _el$40 = _el$39.nextSibling,
          [_el$41, _co$0] = _$getNextMarker(_el$40.nextSibling);
        _$insert(_el$37, _$createComponent(Dynamic, {
          get component() {
            return metricHeadingTag(props.headingLevel);
          },
          "class": "ts-detail-heading",
          get children() {
            return item.title;
          }
        }), _el$39, _co$9);
        _$insert(_el$37, () => item.content, _el$41, _co$0);
        return _el$37;
      })()
    }));
    return _el$36;
  })();
}
