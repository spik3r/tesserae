// Generated from solid/index.jsx by node solid/build.mjs.
import { createComponent as _$createComponent } from "solid-js/web";
import { ssr as _$ssr } from "solid-js/web";
import { memo as _$memo } from "solid-js/web";
import { ssrAttribute as _$ssrAttribute } from "solid-js/web";
import { escape as _$escape } from "solid-js/web";
import { ssrHydrationKey as _$ssrHydrationKey } from "solid-js/web";
var _tmpl$ = ["<small", ">", "</small>"],
  _tmpl$2 = ["<p", ">", "</p>"],
  _tmpl$3 = ["<section", " class=\"ts-card ts-metric\"><h2>", "</h2><p class=\"ts-value\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--></p><!--$-->", "<!--/--></section>"],
  _tmpl$4 = ["<section", " class=\"ts-card\"><h2>", "</h2><p class=\"ts-status\"", ">", "</p></section>"],
  _tmpl$5 = ["<section", " class=\"ts-card\"><h2>", "</h2><label><!--$-->", "<!--/--><progress", ">", "</progress></label><p>", "</p></section>"],
  _tmpl$6 = ["<span", " class=\"ts-table-description\">", "</span>"],
  _tmpl$7 = ["<section", " class=\"ts-card ts-wide\"><div class=\"ts-table-scroll\" role=\"region\" tabindex=\"0\"", "><table><caption><!--$-->", "<!--/--><!--$-->", "<!--/--></caption><thead><tr>", "</tr></thead><tbody>", "</tbody></table></div></section>"],
  _tmpl$8 = ["<th", " scope=\"col\">", "</th>"],
  _tmpl$9 = ["<tr", "><td", ">No records</td></tr>"],
  _tmpl$0 = ["<tr", ">", "</tr>"],
  _tmpl$1 = ["<th", " scope=\"row\">", "</th>"],
  _tmpl$10 = ["<td", ">", "</td>"],
  _tmpl$11 = ["<header", " class=\"ts-header\"><p class=\"ts-eyebrow\"", ">", "</p><h1>", "</h1><!--$-->", "<!--/--></header>"],
  _tmpl$12 = ["<div", " class=\"ts-grid\">", "</div>"],
  _tmpl$13 = ["<footer", ">", "</footer>"];
import { createMemo, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { englishAttributes, normalizeDashboard, normalizeDashboardComponent } from '../common/dashboard.js';
import { choice, invalid, language } from '../common/validation.js';
function checkedComponent(props, type) {
  return createMemo(() => {
    const component = normalizeDashboardComponent(props.component);
    if (component.type !== type) invalid(TypeError, `Expected ${type} component`, '$.type');
    return component;
  });
}
function cardLanguage(lang) {
  return lang === undefined ? undefined : language(lang, '$.lang');
}
function MetricCard(props) {
  const absentLanguage = createMemo(() => props.data.state === 'value' ? {} : englishAttributes(props.lang));
  return _$ssr(_tmpl$3, _$ssrHydrationKey(), _$escape(props.data.title), _$ssrAttribute("lang", _$escape(absentLanguage().lang, true), false) + _$ssrAttribute("dir", _$escape(absentLanguage().dir, true), false), _$escape(props.data.displayValue), _$escape(_$createComponent(Show, {
    get when() {
      return _$memo(() => props.data.state === 'value')() && props.data.unit;
    },
    get children() {
      return [' ', _$ssr(_tmpl$, _$ssrHydrationKey(), _$escape(props.data.unit))];
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.data.description;
    },
    get children() {
      return _$ssr(_tmpl$2, _$ssrHydrationKey(), _$escape(props.data.description));
    }
  })));
}
function StatusCard(props) {
  return _$ssr(_tmpl$4, _$ssrHydrationKey(), _$escape(props.data.title), _$ssrAttribute("data-tone", _$escape(props.data.tone, true), false), _$escape(props.data.label));
}
function ProgressCard(props) {
  const range = () => `${props.data.value} / ${props.data.max}`;
  return _$ssr(_tmpl$5, _$ssrHydrationKey(), _$escape(props.data.title), _$escape(props.data.label), _$ssrAttribute("max", _$escape(props.data.max, true), false) + _$ssrAttribute("value", _$escape(props.data.value, true), false), _$escape(range()), _$escape(range()));
}
function TableCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return _$ssr(_tmpl$7, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.data.title, true), false), _$escape(props.data.title), _$escape(_$createComponent(Show, {
    get when() {
      return props.data.description;
    },
    get children() {
      return [' ', _$ssr(_tmpl$6, _$ssrHydrationKey(), _$escape(props.data.description))];
    }
  })), _$escape(_$createComponent(Index, {
    get each() {
      return props.data.columns;
    },
    children: column => _$ssr(_tmpl$8, _$ssrHydrationKey(), _$escape(column()))
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.data.rows.length;
    },
    get fallback() {
      return _$ssr(_tmpl$9, _$ssrHydrationKey(), _$ssrAttribute("colspan", _$escape(props.data.columns.length, true), false) + _$ssrAttribute("lang", _$escape(english().lang, true), false) + _$ssrAttribute("dir", _$escape(english().dir, true), false));
    },
    get children() {
      return _$createComponent(Index, {
        get each() {
          return props.data.rows;
        },
        children: row => _$ssr(_tmpl$0, _$ssrHydrationKey(), _$escape(_$createComponent(Index, {
          get each() {
            return row();
          },
          children: (cell, index) => _$createComponent(Show, {
            get when() {
              return props.data.rowHeaders && index === 0;
            },
            get fallback() {
              return _$ssr(_tmpl$10, _$ssrHydrationKey(), _$escape(cell()));
            },
            get children() {
              return _$ssr(_tmpl$1, _$ssrHydrationKey(), _$escape(cell()));
            }
          })
        })))
      });
    }
  })));
}
export function Metric(props) {
  const component = checkedComponent(props, 'metric');
  const lang = createMemo(() => cardLanguage(props.lang));
  return _$createComponent(MetricCard, {
    get data() {
      return component();
    },
    get lang() {
      return lang();
    }
  });
}
export function Status(props) {
  const component = checkedComponent(props, 'status');
  return _$createComponent(StatusCard, {
    get data() {
      return component();
    }
  });
}
export function Progress(props) {
  const component = checkedComponent(props, 'progress');
  return _$createComponent(ProgressCard, {
    get data() {
      return component();
    }
  });
}
export function Table(props) {
  const component = checkedComponent(props, 'table');
  const lang = createMemo(() => cardLanguage(props.lang));
  return _$createComponent(TableCard, {
    get data() {
      return component();
    },
    get lang() {
      return lang();
    }
  });
}
const cards = {
  metric: MetricCard,
  status: StatusCard,
  progress: ProgressCard,
  table: TableCard
};
export function Dashboard(props) {
  const model = createMemo(() => normalizeDashboard(props.model));
  const english = createMemo(() => englishAttributes(model().lang));
  const tag = createMemo(() => choice(props.as === undefined ? 'main' : props.as, ['main', 'section'], '$.as'));
  return _$createComponent(Dynamic, {
    get component() {
      return tag();
    },
    "class": "ts-page ts-dashboard",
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
      return [_$ssr(_tmpl$11, _$ssrHydrationKey(), _$ssrAttribute("lang", model().defaultCategory ? _$escape(english().lang, true) : _$escape(undefined, true), false) + _$ssrAttribute("dir", model().defaultCategory ? _$escape(english().dir, true) : _$escape(undefined, true), false), _$escape(model().category), _$escape(model().title), _$escape(_$createComponent(Show, {
        get when() {
          return model().subtitle;
        },
        get children() {
          return _$ssr(_tmpl$2, _$ssrHydrationKey(), _$escape(model().subtitle));
        }
      }))), _$ssr(_tmpl$12, _$ssrHydrationKey(), _$escape(_$createComponent(Index, {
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
          }
        })
      }))), _$ssr(_tmpl$13, _$ssrHydrationKey() + _$ssrAttribute("lang", model().defaultFooter ? _$escape(english().lang, true) : _$escape(undefined, true), false) + _$ssrAttribute("dir", model().defaultFooter ? _$escape(english().dir, true) : _$escape(undefined, true), false), _$escape(model().footer))];
    }
  });
}
