// Generated from solid/ui-charts.jsx by node solid/build.mjs.
import { template as _$template } from "solid-js/web";
import { delegateEvents as _$delegateEvents } from "solid-js/web";
import { runHydrationEvents as _$runHydrationEvents } from "solid-js/web";
import { setStyleProperty as _$setStyleProperty } from "solid-js/web";
import { setProperty as _$setProperty } from "solid-js/web";
import { setAttribute as _$setAttribute } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { className as _$className } from "solid-js/web";
import { effect as _$effect } from "solid-js/web";
import { getNextElement as _$getNextElement } from "solid-js/web";
import { getNextMarker as _$getNextMarker } from "solid-js/web";
import { insert as _$insert } from "solid-js/web";
var _tmpl$ = /*#__PURE__*/_$template(`<figure><figcaption></figcaption><!$><!/>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<p class=ts-chart-empty>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<svg><path class=ts-gauge-reading d="M 10 64 A 54 54 0 0 1 118 64"pathLength=100></svg>`, false, true, false),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=ts-gauge-dial><svg viewBox="0 0 128 72"aria-hidden=true><path class=ts-gauge-track d="M 10 64 A 54 54 0 0 1 118 64"></path><!$><!/></svg><strong aria-hidden=true></strong><meter class=ts-chart-visually-hidden>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div class=ts-gauge-range aria-hidden=true><span></span><span>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<ul class=ts-bar-list>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<li><span></span><span class=ts-bar-track aria-hidden=true><span class=ts-bar-fill></span></span><strong>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div class=ts-pie-body><svg viewBox="0 0 120 120"aria-hidden=true><circle class=ts-pie-track cx=60 cy=60 r=48></circle><!$><!/></svg><ul class=ts-pie-legend>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<svg><circle class=ts-pie-slice cx=60 cy=60 r=48 pathLength=100></svg>`, false, true, false),
  _tmpl$0 = /*#__PURE__*/_$template(`<li><span class=ts-pie-swatch aria-hidden=true></span><span></span><strong>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<svg><g><path vector-effect=non-scaling-stroke></path><!$><!/></svg>`, false, true, false),
  _tmpl$10 = /*#__PURE__*/_$template(`<svg><path stroke-linecap=round vector-effect=non-scaling-stroke></svg>`, false, true, false),
  _tmpl$11 = /*#__PURE__*/_$template(`<svg><path class=ts-timeline-fill></svg>`, false, true, false),
  _tmpl$12 = /*#__PURE__*/_$template(`<div class=ts-timeline-grid aria-hidden=true><div class=ts-timeline-ticks></div><div class=ts-timeline-plot><!$><!/><svg preserveAspectRatio=none><!$><!/><!$><!/><!$><!/></svg></div><div class=ts-timeline-buckets dir=ltr>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<div class=ts-timeline-gridline>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<div class=ts-timeline-periods role=group>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<button class=ts-button type=button>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<p class=ts-timeline-print-period>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<li class=ts-timeline-previous>`),
  _tmpl$19 = /*#__PURE__*/_$template(`<th scope=col>`),
  _tmpl$20 = /*#__PURE__*/_$template(`<div class=ts-timeline-content><ul class=ts-timeline-legend><li class=ts-timeline-current></li><!$><!/></ul><!$><!/><details class=ts-timeline-table><summary></summary><div class=ts-table-scroll><table><thead><tr><th scope=col></th><th scope=col></th><!$><!/></tr></thead><tbody>`),
  _tmpl$21 = /*#__PURE__*/_$template(`<td>`),
  _tmpl$22 = /*#__PURE__*/_$template(`<tr><th scope=row></th><td></td><!$><!/>`);
import { createMemo, createSignal, For, Show } from 'solid-js';
import { navigationKeys as keysByOccurrence } from '../common/ui-layout.js';
import { barGeometry, chartSize, formatChartValue, gaugeReading, pieGeometry, selectChartPeriod, timelineGeometry } from '../common/ui-charts.js';
function Chart(props) {
  return (() => {
    var _el$ = _$getNextElement(_tmpl$),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      [_el$4, _co$] = _$getNextMarker(_el$3.nextSibling);
    _$insert(_el$2, () => props.label);
    _$insert(_el$, () => props.children, _el$4, _co$);
    _$effect(() => _$className(_el$, `ts-chart ts-chart-${props.kind}`));
    return _el$;
  })();
}
function Empty(props) {
  return (() => {
    var _el$5 = _$getNextElement(_tmpl$2);
    _$insert(_el$5, () => props.label);
    return _el$5;
  })();
}
export function Gauge(props) {
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const reading = createMemo(() => gaugeReading(props.value, min(), max(), props.thresholds, props.color));
  const display = () => formatChartValue(props.value, props.formatValue);
  const arc = 'M 10 64 A 54 54 0 0 1 118 64';
  return _$createComponent(Chart, {
    kind: "gauge",
    get label() {
      return props.label;
    },
    get children() {
      return _$createComponent(Show, {
        get when() {
          return reading();
        },
        get fallback() {
          return _$createComponent(Empty, {
            get label() {
              return props.emptyLabel ?? 'No reading';
            }
          });
        },
        children: active => [(() => {
          var _el$6 = _$getNextElement(_tmpl$4),
            _el$7 = _el$6.firstChild,
            _el$8 = _el$7.firstChild,
            _el$0 = _el$8.nextSibling,
            [_el$1, _co$2] = _$getNextMarker(_el$0.nextSibling),
            _el$10 = _el$7.nextSibling,
            _el$11 = _el$10.nextSibling;
          _$insert(_el$7, _$createComponent(Show, {
            get when() {
              return active().percent > 0;
            },
            get children() {
              var _el$9 = _$getNextElement(_tmpl$3);
              _$effect(_p$ => {
                var _v$ = active().color,
                  _v$2 = `${active().percent} 100`;
                _v$ !== _p$.e && _$setAttribute(_el$9, "color", _p$.e = _v$);
                _v$2 !== _p$.t && _$setAttribute(_el$9, "stroke-dasharray", _p$.t = _v$2);
                return _p$;
              }, {
                e: undefined,
                t: undefined
              });
              return _el$9;
            }
          }), _el$1, _co$2);
          _$insert(_el$10, display);
          _$effect(_p$ => {
            var _v$3 = active().tone,
              _v$4 = min(),
              _v$5 = max(),
              _v$6 = props.label,
              _v$7 = display();
            _v$3 !== _p$.e && _$setAttribute(_el$6, "data-tone", _p$.e = _v$3);
            _v$4 !== _p$.t && _$setAttribute(_el$11, "min", _p$.t = _v$4);
            _v$5 !== _p$.a && _$setAttribute(_el$11, "max", _p$.a = _v$5);
            _v$6 !== _p$.o && _$setAttribute(_el$11, "aria-label", _p$.o = _v$6);
            _v$7 !== _p$.i && _$setAttribute(_el$11, "aria-valuetext", _p$.i = _v$7);
            return _p$;
          }, {
            e: undefined,
            t: undefined,
            a: undefined,
            o: undefined,
            i: undefined
          });
          _$effect(() => _$setProperty(_el$11, "value", active().value));
          return _el$6;
        })(), (() => {
          var _el$12 = _$getNextElement(_tmpl$5),
            _el$13 = _el$12.firstChild,
            _el$14 = _el$13.nextSibling;
          _$insert(_el$13, () => formatChartValue(min(), props.formatValue));
          _$insert(_el$14, () => formatChartValue(max(), props.formatValue));
          return _el$12;
        })()]
      });
    }
  });
}
export function BarChart(props) {
  const bars = createMemo(() => barGeometry(props.items));
  return _$createComponent(Chart, {
    kind: "bar",
    get label() {
      return props.label;
    },
    get children() {
      return _$createComponent(Show, {
        get when() {
          return bars().some(item => Number.isFinite(item.value));
        },
        get fallback() {
          return _$createComponent(Empty, {
            get label() {
              return props.emptyLabel ?? 'No values';
            }
          });
        },
        get children() {
          var _el$15 = _$getNextElement(_tmpl$6);
          _$insert(_el$15, _$createComponent(For, {
            get each() {
              return bars();
            },
            children: item => (() => {
              var _el$16 = _$getNextElement(_tmpl$7),
                _el$17 = _el$16.firstChild,
                _el$18 = _el$17.nextSibling,
                _el$19 = _el$18.firstChild,
                _el$20 = _el$18.nextSibling;
              _$insert(_el$17, () => item.label);
              _$insert(_el$20, () => formatChartValue(item.value, props.formatValue));
              _$effect(_p$ => {
                var _v$8 = `${item.zero}%`,
                  _v$9 = item.value < 0,
                  _v$0 = `${item.start}%`,
                  _v$1 = `${item.width}%`;
                _v$8 !== _p$.e && _$setStyleProperty(_el$18, "--ts-bar-zero", _p$.e = _v$8);
                _v$9 !== _p$.t && _$setAttribute(_el$19, "data-negative", _p$.t = _v$9);
                _v$0 !== _p$.a && _$setStyleProperty(_el$19, "inset-inline-start", _p$.a = _v$0);
                _v$1 !== _p$.o && _$setStyleProperty(_el$19, "inline-size", _p$.o = _v$1);
                return _p$;
              }, {
                e: undefined,
                t: undefined,
                a: undefined,
                o: undefined
              });
              return _el$16;
            })()
          }));
          return _el$15;
        }
      });
    }
  });
}
export function PieChart(props) {
  const segments = createMemo(() => pieGeometry(props.items));
  return _$createComponent(Chart, {
    kind: "pie",
    get label() {
      return props.label;
    },
    get children() {
      return _$createComponent(Show, {
        get when() {
          return segments().length;
        },
        get fallback() {
          return _$createComponent(Empty, {
            get label() {
              return props.emptyLabel ?? 'No positive values';
            }
          });
        },
        get children() {
          var _el$21 = _$getNextElement(_tmpl$8),
            _el$22 = _el$21.firstChild,
            _el$23 = _el$22.firstChild,
            _el$24 = _el$23.nextSibling,
            [_el$25, _co$3] = _$getNextMarker(_el$24.nextSibling),
            _el$26 = _el$22.nextSibling;
          _$insert(_el$22, _$createComponent(For, {
            get each() {
              return segments();
            },
            children: segment => _$createComponent(Show, {
              get when() {
                return segment.length > 0;
              },
              get children() {
                var _el$27 = _$getNextElement(_tmpl$9);
                _$effect(_p$ => {
                  var _v$10 = segment.color,
                    _v$11 = `${segment.length} 100`,
                    _v$12 = -segment.offset;
                  _v$10 !== _p$.e && _$setAttribute(_el$27, "data-color", _p$.e = _v$10);
                  _v$11 !== _p$.t && _$setAttribute(_el$27, "stroke-dasharray", _p$.t = _v$11);
                  _v$12 !== _p$.a && _$setAttribute(_el$27, "stroke-dashoffset", _p$.a = _v$12);
                  return _p$;
                }, {
                  e: undefined,
                  t: undefined,
                  a: undefined
                });
                return _el$27;
              }
            })
          }), _el$25, _co$3);
          _$insert(_el$26, _$createComponent(For, {
            get each() {
              return segments();
            },
            children: item => (() => {
              var _el$28 = _$getNextElement(_tmpl$0),
                _el$29 = _el$28.firstChild,
                _el$30 = _el$29.nextSibling,
                _el$31 = _el$30.nextSibling;
              _$insert(_el$30, () => item.label);
              _$insert(_el$31, () => formatChartValue(item.value, props.formatValue));
              _$effect(() => _$setAttribute(_el$28, "data-color", item.color));
              return _el$28;
            })()
          }));
          return _el$21;
        }
      });
    }
  });
}
function TimelineSeries(props) {
  return (() => {
    var _el$32 = _$getNextElement(_tmpl$1),
      _el$33 = _el$32.firstChild,
      _el$34 = _el$33.nextSibling,
      [_el$35, _co$4] = _$getNextMarker(_el$34.nextSibling);
    _$insert(_el$32, _$createComponent(For, {
      get each() {
        return props.series.dots;
      },
      children: ({
        x,
        y
      }) => (() => {
        var _el$36 = _$getNextElement(_tmpl$10);
        _$setAttribute(_el$36, "d", `M${x},${y}h0`);
        return _el$36;
      })()
    }), _el$35, _co$4);
    _$effect(_p$ => {
      var _v$13 = `ts-timeline-${props.name}`,
        _v$14 = props.series.path;
      _v$13 !== _p$.e && _$setAttribute(_el$32, "class", _p$.e = _v$13);
      _v$14 !== _p$.t && _$setAttribute(_el$33, "d", _p$.t = _v$14);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$32;
  })();
}
function TimelinePlot(props) {
  return (() => {
    var _el$37 = _$getNextElement(_tmpl$12),
      _el$38 = _el$37.firstChild,
      _el$39 = _el$38.nextSibling,
      _el$48 = _el$39.firstChild,
      [_el$49, _co$8] = _$getNextMarker(_el$48.nextSibling),
      _el$40 = _el$49.nextSibling,
      _el$42 = _el$40.firstChild,
      [_el$43, _co$5] = _$getNextMarker(_el$42.nextSibling),
      _el$44 = _el$43.nextSibling,
      [_el$45, _co$6] = _$getNextMarker(_el$44.nextSibling),
      _el$46 = _el$45.nextSibling,
      [_el$47, _co$7] = _$getNextMarker(_el$46.nextSibling),
      _el$50 = _el$39.nextSibling;
    _$insert(_el$38, _$createComponent(For, {
      get each() {
        return props.graph.ticks;
      },
      children: tick => (() => {
        var _el$51 = _$getNextElement(_tmpl$13);
        _$insert(_el$51, (() => {
          var _c$ = _$memo(() => props.formatValue == null);
          return () => _c$() ? tick.label : formatChartValue(tick.value, props.formatValue);
        })());
        _$effect(_$p => _$setStyleProperty(_el$51, "inset-block-start", `${tick.percent}%`));
        return _el$51;
      })()
    }));
    _$insert(_el$39, _$createComponent(For, {
      get each() {
        return props.graph.ticks;
      },
      children: tick => (() => {
        var _el$52 = _$getNextElement(_tmpl$14);
        _$effect(_$p => _$setStyleProperty(_el$52, "inset-block-start", `${tick.percent}%`));
        return _el$52;
      })()
    }), _el$49, _co$8);
    _$insert(_el$40, _$createComponent(Show, {
      get when() {
        return props.graph.current.areaPath;
      },
      get children() {
        var _el$41 = _$getNextElement(_tmpl$11);
        _$effect(() => _$setAttribute(_el$41, "d", props.graph.current.areaPath));
        return _el$41;
      }
    }), _el$43, _co$5);
    _$insert(_el$40, _$createComponent(TimelineSeries, {
      get series() {
        return props.graph.current;
      },
      name: "current"
    }), _el$45, _co$6);
    _$insert(_el$40, _$createComponent(Show, {
      get when() {
        return props.graph.hasPrevious;
      },
      get children() {
        return _$createComponent(TimelineSeries, {
          get series() {
            return props.graph.previous;
          },
          name: "previous"
        });
      }
    }), _el$47, _co$7);
    _$insert(_el$50, _$createComponent(For, {
      get each() {
        return props.graph.labels;
      },
      children: bucket => (() => {
        var _el$53 = _$getNextElement(_tmpl$13);
        _$insert(_el$53, () => bucket.label);
        _$effect(_p$ => {
          var _v$15 = `${bucket.percent}%`,
            _v$16 = `${bucket.maxPercent}%`,
            _v$17 = bucket.percent === 0 ? 'start' : bucket.percent === 100 ? 'end' : undefined;
          _v$15 !== _p$.e && _$setStyleProperty(_el$53, "inset-inline-start", _p$.e = _v$15);
          _v$16 !== _p$.t && _$setStyleProperty(_el$53, "--ts-timeline-bucket-width", _p$.t = _v$16);
          _v$17 !== _p$.a && _$setAttribute(_el$53, "data-edge", _p$.a = _v$17);
          return _p$;
        }, {
          e: undefined,
          t: undefined,
          a: undefined
        });
        return _el$53;
      })()
    }));
    _$effect(() => _$setAttribute(_el$40, "viewBox", `0 0 ${chartSize.width} ${chartSize.height}`));
    return _el$37;
  })();
}
export function TimelineChart(props) {
  const [localValue, setLocalValue] = createSignal(props.defaultValue);
  const periodsByKey = createMemo(() => new Map(keysByOccurrence(props.periods, option => option.id).map(({
    key,
    item
  }) => [key, item])));
  const period = createMemo(() => selectChartPeriod(props.periods, props.value ?? localValue()));
  const graph = createMemo(() => timelineGeometry(period()?.points ?? [], props.variant));
  const currentLabel = () => props.currentLabel ?? 'Current period';
  const previousLabel = () => props.previousLabel ?? 'Previous period';
  function select(id) {
    if (period().id === id) return;
    if (props.value === undefined) setLocalValue(id);
    props.onValueChange?.(id);
  }
  return _$createComponent(Chart, {
    kind: "timeline",
    get label() {
      return props.label;
    },
    get children() {
      return [_$createComponent(Show, {
        get when() {
          return props.periods.length > 1;
        },
        get children() {
          var _el$54 = _$getNextElement(_tmpl$15);
          _$insert(_el$54, _$createComponent(For, {
            get each() {
              return [...periodsByKey().keys()];
            },
            children: key => {
              // Keep the last period readable until the list disposes a removed button.
              const option = createMemo(previous => periodsByKey().get(key) ?? previous);
              return (() => {
                var _el$55 = _$getNextElement(_tmpl$16);
                _el$55.$$click = () => select(option().id);
                _$insert(_el$55, () => option().label);
                _$effect(() => _$setAttribute(_el$55, "aria-pressed", period()?.id === option().id));
                _$runHydrationEvents();
                return _el$55;
              })();
            }
          }));
          _$effect(() => _$setAttribute(_el$54, "aria-label", props.periodLabel ?? 'Time period'));
          return _el$54;
        }
      }), _$createComponent(Show, {
        get when() {
          return period();
        },
        children: active => (() => {
          var _el$56 = _$getNextElement(_tmpl$17);
          _$insert(_el$56, () => active().label);
          return _el$56;
        })()
      }), _$createComponent(Show, {
        get when() {
          return graph();
        },
        get fallback() {
          return _$createComponent(Empty, {
            get label() {
              return props.emptyLabel ?? 'No readings';
            }
          });
        },
        children: active => (() => {
          var _el$57 = _$getNextElement(_tmpl$20),
            _el$58 = _el$57.firstChild,
            _el$59 = _el$58.firstChild,
            _el$61 = _el$59.nextSibling,
            [_el$62, _co$9] = _$getNextMarker(_el$61.nextSibling),
            _el$75 = _el$58.nextSibling,
            [_el$76, _co$1] = _$getNextMarker(_el$75.nextSibling),
            _el$63 = _el$76.nextSibling,
            _el$64 = _el$63.firstChild,
            _el$65 = _el$64.nextSibling,
            _el$66 = _el$65.firstChild,
            _el$67 = _el$66.firstChild,
            _el$68 = _el$67.firstChild,
            _el$69 = _el$68.firstChild,
            _el$70 = _el$69.nextSibling,
            _el$72 = _el$70.nextSibling,
            [_el$73, _co$0] = _$getNextMarker(_el$72.nextSibling),
            _el$74 = _el$67.nextSibling;
          _$insert(_el$59, currentLabel);
          _$insert(_el$58, _$createComponent(Show, {
            get when() {
              return active().hasPrevious;
            },
            get children() {
              var _el$60 = _$getNextElement(_tmpl$18);
              _$insert(_el$60, previousLabel);
              return _el$60;
            }
          }), _el$62, _co$9);
          _$insert(_el$57, _$createComponent(TimelinePlot, {
            get graph() {
              return active();
            },
            get formatValue() {
              return props.formatValue;
            }
          }), _el$76, _co$1);
          _$insert(_el$64, () => props.tableLabel ?? 'Show data');
          _$insert(_el$69, () => props.bucketLabel ?? 'Time');
          _$insert(_el$70, currentLabel);
          _$insert(_el$68, _$createComponent(Show, {
            get when() {
              return active().hasPrevious;
            },
            get children() {
              var _el$71 = _$getNextElement(_tmpl$19);
              _$insert(_el$71, previousLabel);
              return _el$71;
            }
          }), _el$73, _co$0);
          _$insert(_el$74, _$createComponent(For, {
            get each() {
              return period()?.points;
            },
            children: point => (() => {
              var _el$77 = _$getNextElement(_tmpl$22),
                _el$78 = _el$77.firstChild,
                _el$79 = _el$78.nextSibling,
                _el$81 = _el$79.nextSibling,
                [_el$82, _co$10] = _$getNextMarker(_el$81.nextSibling);
              _$insert(_el$78, () => point.label);
              _$insert(_el$79, () => formatChartValue(point.current, props.formatValue));
              _$insert(_el$77, _$createComponent(Show, {
                get when() {
                  return active().hasPrevious;
                },
                get children() {
                  var _el$80 = _$getNextElement(_tmpl$21);
                  _$insert(_el$80, () => formatChartValue(point.previous, props.formatValue));
                  return _el$80;
                }
              }), _el$82, _co$10);
              return _el$77;
            })()
          }));
          _$effect(_p$ => {
            var _v$18 = props.variant ?? 'line',
              _v$19 = period()?.label;
            _v$18 !== _p$.e && _$setAttribute(_el$57, "data-variant", _p$.e = _v$18);
            _v$19 !== _p$.t && _$setAttribute(_el$66, "aria-label", _p$.t = _v$19);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          return _el$57;
        })()
      })];
    }
  });
}
_$delegateEvents(["click"]);
