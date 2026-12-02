// Generated from solid/index.jsx by node solid/build.mjs.
import { memo as _$memo } from "solid-js/web";
import { ssrAttribute as _$ssrAttribute } from "solid-js/web";
import { ssr as _$ssr } from "solid-js/web";
import { escape as _$escape } from "solid-js/web";
import { ssrHydrationKey as _$ssrHydrationKey } from "solid-js/web";
import { mergeProps as _$mergeProps } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
var _tmpl$ = ["<h2", ">", "</h2>"],
  _tmpl$2 = ["<small", ">", "</small>"],
  _tmpl$3 = ["<p", ">", "</p>"],
  _tmpl$4 = ["<section", " class=\"ts-card ts-metric\"", "><!--$-->", "<!--/--><p class=\"ts-value\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--></p><!--$-->", "<!--/--></section>"],
  _tmpl$5 = ["<section", " class=\"ts-card\"", "><!--$-->", "<!--/--><p class=\"ts-status\"", ">", "</p></section>"],
  _tmpl$6 = ["<section", " class=\"ts-card\"", "><!--$-->", "<!--/--><label><!--$-->", "<!--/--><progress", ">", "</progress></label><p>", "</p></section>"],
  _tmpl$7 = ["<span", " class=\"ts-table-description\">", "</span>"],
  _tmpl$8 = ["<section", " class=\"ts-card ts-wide\"", "><div class=\"ts-table-scroll\" role=\"region\" tabindex=\"0\"", "><table><caption><!--$-->", "<!--/--><!--$-->", "<!--/--></caption><thead><tr>", "</tr></thead><tbody>", "</tbody></table></div></section>"],
  _tmpl$9 = ["<th", " scope=\"col\">", "</th>"],
  _tmpl$0 = ["<tr", "><td", ">No records</td></tr>"],
  _tmpl$1 = ["<tr", ">", "</tr>"],
  _tmpl$10 = ["<th", " scope=\"row\">", "</th>"],
  _tmpl$11 = ["<td", ">", "</td>"],
  _tmpl$12 = ["<section", " class=\"ts-card ts-wide\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--></section>"],
  _tmpl$13 = ["<aside", " class=\"ts-card ts-callout ts-wide\"", "><!--$-->", "<!--/--><p>", "</p></aside>"],
  _tmpl$14 = ["<p", ">No metadata</p>"],
  _tmpl$15 = ["<section", " class=\"ts-card ts-wide\"", "><!--$-->", "<!--/--><dl class=\"ts-metadata\">", "</dl><!--$-->", "<!--/--></section>"],
  _tmpl$16 = ["<div", "><dt>", "</dt><dd>", "</dd></div>"],
  _tmpl$17 = ["<section", " class=\"ts-card ts-wide ts-table-group\"", "><!--$-->", "<!--/--><!--$-->", "<!--/--><!--$-->", "<!--/--></section>"],
  _tmpl$18 = ["<p", ">No groups</p>"],
  _tmpl$19 = ["<ol", " class=\"ts-recommendations\">", "</ol>"],
  _tmpl$20 = ["<p", ">No recommendations supplied</p>"],
  _tmpl$21 = ["<p", "><strong", ">Rationale:</strong> <!--$-->", "<!--/--></p>"],
  _tmpl$22 = ["<div", "><dt", ">Owner</dt><dd>", "</dd></div>"],
  _tmpl$23 = ["<div", "><dt", ">Status</dt><dd>", "</dd></div>"],
  _tmpl$24 = ["<dl", " class=\"ts-metadata\"><!--$-->", "<!--/--><!--$-->", "<!--/--></dl>"],
  _tmpl$25 = ["<li", "><!--$-->", "<!--/--><p>", "</p><!--$-->", "<!--/--><!--$-->", "<!--/--></li>"],
  _tmpl$26 = ["<h3", ">", "</h3>"],
  _tmpl$27 = ["<header", " class=\"ts-header\"><p class=\"ts-eyebrow\"", ">", "</p><!--$-->", "<!--/--><!--$-->", "<!--/--></header>"],
  _tmpl$28 = ["<div", " class=\"ts-grid\">", "</div>"],
  _tmpl$29 = ["<footer", ">", "</footer>"],
  _tmpl$30 = ["<h1", ">", "</h1>"];
import { createMemo, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { englishAttributes, normalizeDashboard, normalizeDashboardComponent } from '../common/dashboard.js';
import { normalizeReport, normalizeReportComponent } from '../common/report.js';
import { choice, invalid, language, metricHeadingTag, pageHeadingTags } from '../common/validation.js';
function standaloneCard(Card, props, type, normalizeComponent = normalizeDashboardComponent, headingTag) {
  const data = createMemo(() => {
    const component = normalizeComponent(props.component);
    if (component.type !== type) invalid(TypeError, `Expected ${type} component`, '$.type');
    return component;
  });
  const lang = createMemo(() => props.lang === undefined ? undefined : language(props.lang, '$.lang'));
  return _$createComponent(Card, {
    get data() {
      return data();
    },
    get lang() {
      return lang();
    },
    get sectionLang() {
      return lang();
    },
    get headingTag() {
      return headingTag?.();
    }
  });
}
function CardHeading(props) {
  const tag = () => props.standaloneTag ?? props.headings?.card ?? 'h2';
  return _$createComponent(Show, {
    get when() {
      return tag() !== 'h2';
    },
    get fallback() {
      return _$ssr(_tmpl$, _$ssrHydrationKey(), _$escape(props.title));
    },
    get children() {
      return _$createComponent(Dynamic, _$mergeProps({
        get component() {
          return tag();
        }
      }, () => props.headings ? {
        class: 'ts-card-heading'
      } : {}, {
        get children() {
          return props.title;
        }
      }));
    }
  });
}
function MetricCard(props) {
  const absentLanguage = createMemo(() => props.data.state === 'value' ? {} : englishAttributes(props.lang));
  return _$ssr(_tmpl$4, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(props.sectionLang, true), false), _$escape(_$createComponent(CardHeading, {
    get title() {
      return props.data.title;
    },
    get headings() {
      return props.headings;
    },
    get standaloneTag() {
      return props.headingTag;
    }
  })), _$ssrAttribute("lang", _$escape(absentLanguage().lang, true), false) + _$ssrAttribute("dir", _$escape(absentLanguage().dir, true), false), _$escape(props.data.displayValue), _$escape(_$createComponent(Show, {
    get when() {
      return _$memo(() => props.data.state === 'value')() && props.data.unit;
    },
    get children() {
      return [' ', _$ssr(_tmpl$2, _$ssrHydrationKey(), _$escape(props.data.unit))];
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.data.description;
    },
    get children() {
      return _$ssr(_tmpl$3, _$ssrHydrationKey(), _$escape(props.data.description));
    }
  })));
}
function StatusCard(props) {
  return _$ssr(_tmpl$5, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(props.sectionLang, true), false), _$escape(_$createComponent(CardHeading, {
    get title() {
      return props.data.title;
    },
    get headings() {
      return props.headings;
    }
  })), _$ssrAttribute("data-tone", _$escape(props.data.tone, true), false), _$escape(props.data.label));
}
function ProgressCard(props) {
  const range = () => `${props.data.value} / ${props.data.max}`;
  return _$ssr(_tmpl$6, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(props.sectionLang, true), false), _$escape(_$createComponent(CardHeading, {
    get title() {
      return props.data.title;
    },
    get headings() {
      return props.headings;
    }
  })), _$escape(props.data.label), _$ssrAttribute("max", _$escape(props.data.max, true), false) + _$ssrAttribute("value", _$escape(props.data.value, true), false), _$escape(range()), _$escape(range()));
}
function TableCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return _$ssr(_tmpl$8, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(props.sectionLang, true), false), _$ssrAttribute("aria-label", _$escape(props.data.title, true), false), _$escape(props.data.title), _$escape(_$createComponent(Show, {
    get when() {
      return props.data.description;
    },
    get children() {
      return [' ', _$ssr(_tmpl$7, _$ssrHydrationKey(), _$escape(props.data.description))];
    }
  })), _$escape(_$createComponent(Index, {
    get each() {
      return props.data.columns;
    },
    children: column => _$ssr(_tmpl$9, _$ssrHydrationKey(), _$escape(column()))
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.data.rows.length;
    },
    get fallback() {
      return _$ssr(_tmpl$0, _$ssrHydrationKey(), _$ssrAttribute("colspan", _$escape(props.data.columns.length, true), false) + _$ssrAttribute("lang", _$escape(english().lang, true), false) + _$ssrAttribute("dir", _$escape(english().dir, true), false));
    },
    get children() {
      return _$createComponent(Index, {
        get each() {
          return props.data.rows;
        },
        children: row => _$ssr(_tmpl$1, _$ssrHydrationKey(), _$escape(_$createComponent(Index, {
          get each() {
            return row();
          },
          children: (cell, index) => _$createComponent(Show, {
            get when() {
              return props.data.rowHeaders && index === 0;
            },
            get fallback() {
              return _$ssr(_tmpl$11, _$ssrHydrationKey(), _$escape(cell()));
            },
            get children() {
              return _$ssr(_tmpl$10, _$ssrHydrationKey(), _$escape(cell()));
            }
          })
        })))
      });
    }
  })));
}
function SectionCard(props) {
  return _$ssr(_tmpl$12, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(props.sectionLang, true), false), _$escape(_$createComponent(CardHeading, {
    get title() {
      return props.data.title;
    },
    get headings() {
      return props.headings;
    }
  })), _$escape(_$createComponent(Index, {
    get each() {
      return props.data.paragraphs;
    },
    children: paragraph => _$ssr(_tmpl$3, _$ssrHydrationKey(), _$escape(paragraph()))
  })));
}
function CalloutCard(props) {
  return _$ssr(_tmpl$13, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(props.sectionLang, true), false), _$escape(_$createComponent(CardHeading, {
    get title() {
      return props.data.title;
    },
    get headings() {
      return props.headings;
    }
  })), _$escape(props.data.text));
}
function MetadataCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return _$ssr(_tmpl$15, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(props.sectionLang, true), false), _$escape(_$createComponent(CardHeading, {
    get title() {
      return props.data.title;
    },
    get headings() {
      return props.headings;
    }
  })), _$escape(_$createComponent(Index, {
    get each() {
      return props.data.entries;
    },
    children: entry => _$ssr(_tmpl$16, _$ssrHydrationKey(), _$escape(entry().label), _$escape(entry().value))
  })), _$escape(_$createComponent(Show, {
    get when() {
      return !props.data.entries.length;
    },
    get children() {
      return _$ssr(_tmpl$14, _$ssrHydrationKey() + _$ssrAttribute("lang", _$escape(english().lang, true), false) + _$ssrAttribute("dir", _$escape(english().dir, true), false));
    }
  })));
}
function GroupedTableCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return _$ssr(_tmpl$17, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(props.sectionLang, true), false), _$escape(_$createComponent(CardHeading, {
    get title() {
      return props.data.title;
    },
    get headings() {
      return props.headings;
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.data.description;
    },
    get children() {
      return _$ssr(_tmpl$3, _$ssrHydrationKey(), _$escape(props.data.description));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.data.groups.length;
    },
    get fallback() {
      return _$ssr(_tmpl$18, _$ssrHydrationKey() + _$ssrAttribute("lang", _$escape(english().lang, true), false) + _$ssrAttribute("dir", _$escape(english().dir, true), false));
    },
    get children() {
      return _$createComponent(Index, {
        get each() {
          return props.data.groups;
        },
        children: group => _$createComponent(TableCard, {
          get data() {
            return group();
          },
          get lang() {
            return props.lang;
          }
        })
      });
    }
  })));
}
function RecommendationsCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  const itemTag = () => props.headings?.item ?? 'h3';
  return _$ssr(_tmpl$12, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(props.sectionLang, true), false), _$escape(_$createComponent(CardHeading, {
    get title() {
      return props.data.title;
    },
    get headings() {
      return props.headings;
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.data.items.length;
    },
    get fallback() {
      return _$ssr(_tmpl$20, _$ssrHydrationKey() + _$ssrAttribute("lang", _$escape(english().lang, true), false) + _$ssrAttribute("dir", _$escape(english().dir, true), false));
    },
    get children() {
      return _$ssr(_tmpl$19, _$ssrHydrationKey(), _$escape(_$createComponent(Index, {
        get each() {
          return props.data.items;
        },
        children: item => _$ssr(_tmpl$25, _$ssrHydrationKey(), _$escape(_$createComponent(Show, {
          get when() {
            return itemTag() !== 'h3';
          },
          get fallback() {
            return _$ssr(_tmpl$26, _$ssrHydrationKey(), _$escape(item().title));
          },
          get children() {
            return _$createComponent(Dynamic, {
              get component() {
                return itemTag();
              },
              "class": "ts-item-heading",
              get children() {
                return item().title;
              }
            });
          }
        })), _$escape(item().action), _$escape(_$createComponent(Show, {
          get when() {
            return item().rationale;
          },
          get children() {
            return _$ssr(_tmpl$21, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(english().lang, true), false) + _$ssrAttribute("dir", _$escape(english().dir, true), false), _$escape(item().rationale));
          }
        })), _$escape(_$createComponent(Show, {
          get when() {
            return item().owner || item().status;
          },
          get children() {
            return _$ssr(_tmpl$24, _$ssrHydrationKey(), _$escape(_$createComponent(Show, {
              get when() {
                return item().owner;
              },
              get children() {
                return _$ssr(_tmpl$22, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(english().lang, true), false) + _$ssrAttribute("dir", _$escape(english().dir, true), false), _$escape(item().owner));
              }
            })), _$escape(_$createComponent(Show, {
              get when() {
                return item().status;
              },
              get children() {
                return _$ssr(_tmpl$23, _$ssrHydrationKey(), _$ssrAttribute("lang", _$escape(english().lang, true), false) + _$ssrAttribute("dir", _$escape(english().dir, true), false), _$escape(item().status));
              }
            })));
          }
        })))
      })));
    }
  })));
}
export function Metric(props) {
  return standaloneCard(MetricCard, props, 'metric', normalizeDashboardComponent, () => metricHeadingTag(props.headingLevel));
}
export function Status(props) {
  return standaloneCard(StatusCard, props, 'status');
}
export function Progress(props) {
  return standaloneCard(ProgressCard, props, 'progress');
}
export function Table(props) {
  return standaloneCard(TableCard, props, 'table');
}
export function Section(props) {
  return standaloneCard(SectionCard, props, 'section', normalizeReportComponent);
}
export function Callout(props) {
  return standaloneCard(CalloutCard, props, 'callout', normalizeReportComponent);
}
export function Metadata(props) {
  return standaloneCard(MetadataCard, props, 'metadata', normalizeReportComponent);
}
export function GroupedTable(props) {
  return standaloneCard(GroupedTableCard, props, 'grouped-table', normalizeReportComponent);
}
export function Recommendations(props) {
  return standaloneCard(RecommendationsCard, props, 'recommendations', normalizeReportComponent);
}
const cards = {
  metric: MetricCard,
  status: StatusCard,
  progress: ProgressCard,
  table: TableCard,
  section: SectionCard,
  callout: CalloutCard,
  metadata: MetadataCard,
  'grouped-table': GroupedTableCard,
  recommendations: RecommendationsCard
};
function Presentation(props) {
  const model = () => props.model;
  const english = createMemo(() => englishAttributes(model().lang));
  const tag = createMemo(() => choice(props.as === undefined ? 'main' : props.as, ['main', 'section'], '$.as'));
  const headings = createMemo(() => pageHeadingTags(props.headingLevel));
  return _$createComponent(Dynamic, {
    get component() {
      return tag();
    },
    get ["class"]() {
      return `ts-page ts-${model().kind}`;
    },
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
      return [_$ssr(_tmpl$27, _$ssrHydrationKey(), _$ssrAttribute("lang", model().defaultCategory ? _$escape(english().lang, true) : _$escape(undefined, true), false) + _$ssrAttribute("dir", model().defaultCategory ? _$escape(english().dir, true) : _$escape(undefined, true), false), _$escape(model().category), _$escape(_$createComponent(Show, {
        get when() {
          return headings().title !== 'h1';
        },
        get fallback() {
          return _$ssr(_tmpl$30, _$ssrHydrationKey(), _$escape(model().title));
        },
        get children() {
          return _$createComponent(Dynamic, {
            get component() {
              return headings().title;
            },
            "class": "ts-page-heading",
            get children() {
              return model().title;
            }
          });
        }
      })), _$escape(_$createComponent(Show, {
        get when() {
          return model().subtitle;
        },
        get children() {
          return _$ssr(_tmpl$3, _$ssrHydrationKey(), _$escape(model().subtitle));
        }
      }))), _$ssr(_tmpl$28, _$ssrHydrationKey(), _$escape(_$createComponent(Index, {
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
          },
          get headings() {
            return headings();
          }
        })
      }))), _$ssr(_tmpl$29, _$ssrHydrationKey() + _$ssrAttribute("lang", model().defaultFooter ? _$escape(english().lang, true) : _$escape(undefined, true), false) + _$ssrAttribute("dir", model().defaultFooter ? _$escape(english().dir, true) : _$escape(undefined, true), false), _$escape(model().footer))];
    }
  });
}
export function Dashboard(props) {
  const model = createMemo(() => normalizeDashboard(props.model));
  return _$createComponent(Presentation, {
    get model() {
      return model();
    },
    get as() {
      return props.as;
    },
    get headingLevel() {
      return props.headingLevel;
    }
  });
}
export function Report(props) {
  const model = createMemo(() => normalizeReport(props.model));
  return _$createComponent(Presentation, {
    get model() {
      return model();
    },
    get as() {
      return props.as;
    },
    get headingLevel() {
      return props.headingLevel;
    }
  });
}
