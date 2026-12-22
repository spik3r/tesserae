// Generated from solid/ui-charts.jsx by node solid/build.mjs.
import { ssrStyleProperty as _$ssrStyleProperty } from "solid-js/web";
import { ssrAttribute as _$ssrAttribute } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { ssr as _$ssr } from "solid-js/web";
import { escape as _$escape } from "solid-js/web";
import { ssrHydrationKey as _$ssrHydrationKey } from "solid-js/web";
var _tmpl$ = ["<figure", " class=\"", "\"><figcaption>", "</figcaption><!--$-->", "<!--/--></figure>"],
  _tmpl$2 = ["<p", " class=\"ts-chart-empty\">", "</p>"],
  _tmpl$3 = ["<path", " class=\"ts-gauge-reading\" d=\"M 10 64 A 54 54 0 0 1 118 64\" pathLength=\"100\"", " stroke-dasharray=\"", "\"></path>"],
  _tmpl$4 = ["<div", " class=\"ts-gauge-dial\"", "><svg viewBox=\"0 0 128 72\" aria-hidden=\"true\"><path class=\"ts-gauge-track\" d=\"M 10 64 A 54 54 0 0 1 118 64\"></path><!--$-->", "<!--/--></svg><strong aria-hidden=\"true\">", "</strong><meter class=\"ts-chart-visually-hidden\"", "></meter></div>"],
  _tmpl$5 = ["<div", " class=\"ts-gauge-range\" aria-hidden=\"true\"><span>", "</span><span>", "</span></div>"],
  _tmpl$6 = ["<ul", " class=\"ts-bar-list\">", "</ul>"],
  _tmpl$7 = ["<li", "><span>", "</span><span class=\"ts-bar-track\" aria-hidden=\"true\" style=\"", "\"><span class=\"ts-bar-fill\"", " style=\"", "\"></span></span><strong>", "</strong></li>"],
  _tmpl$8 = ["<div", " class=\"ts-pie-body\"><svg viewBox=\"0 0 120 120\" aria-hidden=\"true\"><circle class=\"ts-pie-track\" cx=\"60\" cy=\"60\" r=\"48\"></circle><!--$-->", "<!--/--></svg><ul class=\"ts-pie-legend\">", "</ul></div>"],
  _tmpl$9 = ["<circle", " class=\"ts-pie-slice\"", " cx=\"60\" cy=\"60\" r=\"48\" pathLength=\"100\" stroke-dasharray=\"", "\"", "></circle>"],
  _tmpl$0 = ["<li", "><span class=\"ts-pie-swatch\" aria-hidden=\"true\"></span><span>", "</span><strong>", "</strong></li>"],
  _tmpl$1 = ["<g", " class=\"", "\"><path", " vector-effect=\"non-scaling-stroke\"></path><!--$-->", "<!--/--></g>"],
  _tmpl$10 = ["<path", " d=\"", "\" stroke-linecap=\"round\" vector-effect=\"non-scaling-stroke\"></path>"],
  _tmpl$11 = ["<path", " class=\"ts-timeline-fill\"", "></path>"],
  _tmpl$12 = ["<div", " class=\"ts-timeline-grid\" aria-hidden=\"true\"><div class=\"ts-timeline-ticks\">", "</div><div class=\"ts-timeline-plot\"><!--$-->", "<!--/--><svg viewBox=\"", "\" preserveAspectRatio=\"none\"><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></svg></div><div class=\"ts-timeline-buckets\" dir=\"ltr\">", "</div></div>"],
  _tmpl$13 = ["<span", " style=\"", "\">", "</span>"],
  _tmpl$14 = ["<div", " class=\"ts-timeline-gridline\" style=\"", "\"></div>"],
  _tmpl$15 = ["<span", " style=\"", "\"", ">", "</span>"],
  _tmpl$16 = ["<div", " class=\"ts-timeline-periods\" role=\"group\"", ">", "</div>"],
  _tmpl$17 = ["<button", " class=\"ts-button\" type=\"button\"", ">", "</button>"],
  _tmpl$18 = ["<p", " class=\"ts-timeline-print-period\">", "</p>"],
  _tmpl$19 = ["<li", " class=\"ts-timeline-previous\">", "</li>"],
  _tmpl$20 = ["<th", " scope=\"col\">", "</th>"],
  _tmpl$21 = ["<div", " class=\"ts-timeline-content\"", "><ul class=\"ts-timeline-legend\"><li class=\"ts-timeline-current\">", "</li><!--$-->", "<!--/--></ul><!--$-->", "<!--/--><details class=\"ts-timeline-table\"><summary>", "</summary><div class=\"ts-table-scroll\"><table", "><thead><tr><th scope=\"col\">", "</th><th scope=\"col\">", "</th><!--$-->", "<!--/--></tr></thead><tbody>", "</tbody></table></div></details></div>"],
  _tmpl$22 = ["<td", ">", "</td>"],
  _tmpl$23 = ["<tr", "><th scope=\"row\">", "</th><td>", "</td><!--$-->", "<!--/--></tr>"];
import { createMemo, createSignal, For, Show } from 'solid-js';
import { navigationKeys as keysByOccurrence } from '../common/ui-layout.js';
import { barGeometry, chartSize, formatChartValue, gaugeReading, pieGeometry, selectChartPeriod, timelineGeometry } from '../common/ui-charts.js';
function Chart(props) {
  return _$ssr(_tmpl$, _$ssrHydrationKey(), `ts-chart ts-chart-${_$escape(props.kind, true)}`, _$escape(props.label), _$escape(props.children));
}
function Empty(props) {
  return _$ssr(_tmpl$2, _$ssrHydrationKey(), _$escape(props.label));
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
        children: active => [_$ssr(_tmpl$4, _$ssrHydrationKey(), _$ssrAttribute("data-tone", _$escape(active().tone, true), false), _$escape(_$createComponent(Show, {
          get when() {
            return active().percent > 0;
          },
          get children() {
            return _$ssr(_tmpl$3, _$ssrHydrationKey(), _$ssrAttribute("color", _$escape(active().color, true), false), `${_$escape(active().percent, true)} 100`);
          }
        })), _$escape(display()), _$ssrAttribute("min", _$escape(min(), true), false) + _$ssrAttribute("max", _$escape(max(), true), false) + _$ssrAttribute("value", _$escape(active().value, true), false) + _$ssrAttribute("aria-label", _$escape(props.label, true), false) + _$ssrAttribute("aria-valuetext", _$escape(display(), true), false)), _$ssr(_tmpl$5, _$ssrHydrationKey(), _$escape(formatChartValue(min(), props.formatValue)), _$escape(formatChartValue(max(), props.formatValue)))]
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
          return _$ssr(_tmpl$6, _$ssrHydrationKey(), _$escape(_$createComponent(For, {
            get each() {
              return bars();
            },
            children: item => _$ssr(_tmpl$7, _$ssrHydrationKey(), _$escape(item.label), _$ssrStyleProperty("--ts-bar-zero:", `${_$escape(item.zero, true)}%`), _$ssrAttribute("data-negative", _$escape(item.value, true) < 0, false), _$ssrStyleProperty("inset-inline-start:", `${_$escape(item.start, true)}%`) + _$ssrStyleProperty(";inline-size:", `${_$escape(item.width, true)}%`), _$escape(formatChartValue(item.value, props.formatValue)))
          })));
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
          return _$ssr(_tmpl$8, _$ssrHydrationKey(), _$escape(_$createComponent(For, {
            get each() {
              return segments();
            },
            children: segment => _$createComponent(Show, {
              get when() {
                return segment.length > 0;
              },
              get children() {
                return _$ssr(_tmpl$9, _$ssrHydrationKey(), _$ssrAttribute("data-color", _$escape(segment.color, true), false), `${_$escape(segment.length, true)} 100`, _$ssrAttribute("stroke-dashoffset", -segment.offset, false));
              }
            })
          })), _$escape(_$createComponent(For, {
            get each() {
              return segments();
            },
            children: item => _$ssr(_tmpl$0, _$ssrHydrationKey() + _$ssrAttribute("data-color", _$escape(item.color, true), false), _$escape(item.label), _$escape(formatChartValue(item.value, props.formatValue)))
          })));
        }
      });
    }
  });
}
function TimelineSeries(props) {
  return _$ssr(_tmpl$1, _$ssrHydrationKey(), `ts-timeline-${_$escape(props.name, true)}`, _$ssrAttribute("d", _$escape(props.series.path, true), false), _$escape(_$createComponent(For, {
    get each() {
      return props.series.dots;
    },
    children: ({
      x,
      y
    }) => _$ssr(_tmpl$10, _$ssrHydrationKey(), `M${_$escape(x, true)},${_$escape(y, true)}h0`)
  })));
}
function TimelinePlot(props) {
  return _$ssr(_tmpl$12, _$ssrHydrationKey(), _$escape(_$createComponent(For, {
    get each() {
      return props.graph.ticks;
    },
    children: tick => _$ssr(_tmpl$13, _$ssrHydrationKey(), _$ssrStyleProperty("inset-block-start:", `${_$escape(tick.percent, true)}%`), props.formatValue == null ? _$escape(tick.label) : _$escape(formatChartValue(tick.value, props.formatValue)))
  })), _$escape(_$createComponent(For, {
    get each() {
      return props.graph.ticks;
    },
    children: tick => _$ssr(_tmpl$14, _$ssrHydrationKey(), _$ssrStyleProperty("inset-block-start:", `${_$escape(tick.percent, true)}%`))
  })), `0 0 ${_$escape(chartSize.width, true)} ${_$escape(chartSize.height, true)}`, _$escape(_$createComponent(Show, {
    get when() {
      return props.graph.current.areaPath;
    },
    get children() {
      return _$ssr(_tmpl$11, _$ssrHydrationKey(), _$ssrAttribute("d", _$escape(props.graph.current.areaPath, true), false));
    }
  })), _$escape(_$createComponent(TimelineSeries, {
    get series() {
      return props.graph.current;
    },
    name: "current"
  })), _$escape(_$createComponent(Show, {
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
  })), _$escape(_$createComponent(For, {
    get each() {
      return props.graph.labels;
    },
    children: bucket => _$ssr(_tmpl$15, _$ssrHydrationKey(), _$ssrStyleProperty("inset-inline-start:", `${_$escape(bucket.percent, true)}%`) + _$ssrStyleProperty(";--ts-timeline-bucket-width:", `${_$escape(bucket.maxPercent, true)}%`), _$ssrAttribute("data-edge", bucket.percent === 0 ? "start" : bucket.percent === 100 ? "end" : _$escape(undefined, true), false), _$escape(bucket.label))
  })));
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
          return _$ssr(_tmpl$16, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.periodLabel ?? 'Time period', true), false), _$escape(_$createComponent(For, {
            get each() {
              return [...periodsByKey().keys()];
            },
            children: key => {
              // Keep the last period readable until the list disposes a removed button.
              const option = createMemo(previous => periodsByKey().get(key) ?? previous);
              return _$ssr(_tmpl$17, _$ssrHydrationKey(), _$ssrAttribute("aria-pressed", _$escape(period()?.id, true) === _$escape(option().id, true), false), _$escape(option().label));
            }
          })));
        }
      }), _$createComponent(Show, {
        get when() {
          return period();
        },
        children: active => _$ssr(_tmpl$18, _$ssrHydrationKey(), _$escape(active().label))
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
        children: active => _$ssr(_tmpl$21, _$ssrHydrationKey(), _$ssrAttribute("data-variant", _$escape(props.variant ?? 'line', true), false), _$escape(currentLabel()), _$escape(_$createComponent(Show, {
          get when() {
            return active().hasPrevious;
          },
          get children() {
            return _$ssr(_tmpl$19, _$ssrHydrationKey(), _$escape(previousLabel()));
          }
        })), _$escape(_$createComponent(TimelinePlot, {
          get graph() {
            return active();
          },
          get formatValue() {
            return props.formatValue;
          }
        })), _$escape(props.tableLabel ?? 'Show data'), _$ssrAttribute("aria-label", _$escape(period()?.label, true), false), _$escape(props.bucketLabel ?? 'Time'), _$escape(currentLabel()), _$escape(_$createComponent(Show, {
          get when() {
            return active().hasPrevious;
          },
          get children() {
            return _$ssr(_tmpl$20, _$ssrHydrationKey(), _$escape(previousLabel()));
          }
        })), _$escape(_$createComponent(For, {
          get each() {
            return period()?.points;
          },
          children: point => _$ssr(_tmpl$23, _$ssrHydrationKey(), _$escape(point.label), _$escape(formatChartValue(point.current, props.formatValue)), _$escape(_$createComponent(Show, {
            get when() {
              return active().hasPrevious;
            },
            get children() {
              return _$ssr(_tmpl$22, _$ssrHydrationKey(), _$escape(formatChartValue(point.previous, props.formatValue)));
            }
          })))
        })))
      })];
    }
  });
}
