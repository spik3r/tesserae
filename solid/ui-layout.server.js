// Generated from solid/ui-layout.jsx by node solid/build.mjs.
import { ssrStyle as _$ssrStyle } from "solid-js/web";
import { ssrAttribute as _$ssrAttribute } from "solid-js/web";
import { ssrElement as _$ssrElement } from "solid-js/web";
import { mergeProps as _$mergeProps } from "solid-js/web";
import { createComponent as _$createComponent } from "solid-js/web";
import { ssr as _$ssr } from "solid-js/web";
import { escape as _$escape } from "solid-js/web";
import { ssrHydrationKey as _$ssrHydrationKey } from "solid-js/web";
var _tmpl$ = ["<div", " class=\"ts-app-rail\">", "</div>"],
  _tmpl$2 = ["<div class=\"ts-app-content\">", "</div>"],
  _tmpl$3 = ["<p", ">", "</p>"],
  _tmpl$4 = ["<div", " class=\"ts-page-header-actions\">", "</div>"],
  _tmpl$5 = ["<header", " class=\"ts-page-header\"><div class=\"ts-page-header-copy\"><!--$-->", "<!--/--><!--$-->", "<!--/--></div><!--$-->", "<!--/--></header>"],
  _tmpl$6 = ["<footer", " class=\"ts-page-footer\">", "</footer>"],
  _tmpl$7 = ["<ul", ">", "</ul>"],
  _tmpl$8 = ["<li", "><a", ">", "</a></li>"],
  _tmpl$9 = ["<div", " class=\"ts-navigation-group\"><p class=\"ts-navigation-group-title\">", "</p><!--$-->", "<!--/--></div>"],
  _tmpl$0 = ["<nav", " class=\"ts-navigation\"", ">", "</nav>"],
  _tmpl$1 = ["<nav", " class=\"ts-breadcrumbs\"", "><ol>", "</ol></nav>"],
  _tmpl$10 = ["<a", ">", "</a>"],
  _tmpl$11 = ["<li", ">", "</li>"],
  _tmpl$12 = ["<span", ">", "</span>"],
  _tmpl$13 = ["<div", " class=\"ts-stack\">", "</div>"],
  _tmpl$14 = ["<div", " class=\"ts-cluster\">", "</div>"],
  _tmpl$15 = ["<div", " class=\"ts-layout-grid\"", ">", "</div>"],
  _tmpl$16 = ["<div", " class=\"ts-split-secondary\">", "</div>"],
  _tmpl$17 = ["<div", " class=\"ts-split-pane\"", " style=\"", "\"><div class=\"ts-split-primary\">", "</div><!--$-->", "<!--/--><!--$-->", "<!--/--></div>"],
  _tmpl$18 = ["<label", " class=\"ts-split-resize\"><span>", "</span><input type=\"range\"", "></label>"],
  _tmpl$19 = ["<div", " class=\"ts-toolbar\"", ">", "</div>"],
  _tmpl$20 = ["<details", " class=\"ts-disclosure\"", "><summary>", "</summary><!--$-->", "<!--/--></details>"],
  _tmpl$21 = ["<hr", " class=\"ts-separator\">"];
import { children as resolveChildren, createMemo, For, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { currentLink, hasSlot, layoutHref, navigationKeys, shellAttributes, splitResize } from '../common/ui-layout.js';
import { choice, metricHeadingTag } from '../common/validation.js';
export function AppShell(props) {
  const attributes = createMemo(() => shellAttributes(props));
  const rail = resolveChildren(() => props.rail);
  return _$ssrElement("div", _$mergeProps({
    "class": "ts-scope ts-app-shell"
  }, attributes), () => ["<!--$-->", _$escape(_$createComponent(Show, {
    get when() {
      return hasSlot(rail());
    },
    get children() {
      return _$ssr(_tmpl$, _$ssrHydrationKey(), _$escape(rail()));
    }
  })), "<!--/-->", _$ssr(_tmpl$2, _$escape(props.children))], true);
}
export function PageLayout(props) {
  const tag = createMemo(() => choice(props.as === undefined ? 'main' : props.as, ['main', 'section', 'div'], '$.as'));
  return _$createComponent(Dynamic, {
    get component() {
      return tag();
    },
    "class": "ts-page-layout",
    get ["aria-label"]() {
      return props.label;
    },
    get children() {
      return props.children;
    }
  });
}
export function PageHeader(props) {
  const heading = createMemo(() => metricHeadingTag(props.headingLevel === undefined ? 1 : props.headingLevel));
  const actions = resolveChildren(() => props.actions);
  return _$ssr(_tmpl$5, _$ssrHydrationKey(), _$escape(_$createComponent(Dynamic, {
    get component() {
      return heading();
    },
    get children() {
      return props.title;
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return props.description;
    },
    get children() {
      return _$ssr(_tmpl$3, _$ssrHydrationKey(), _$escape(props.description));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return hasSlot(actions());
    },
    get children() {
      return _$ssr(_tmpl$4, _$ssrHydrationKey(), _$escape(actions()));
    }
  })));
}
export function PageFooter(props) {
  return _$ssr(_tmpl$6, _$ssrHydrationKey(), _$escape(props.children));
}
function keyedNavigation(items, identify) {
  return createMemo(() => new Map(navigationKeys(items() ?? [], identify).map(entry => [entry.key, entry])));
}
function NavigationList(props) {
  const entries = keyedNavigation(() => props.items, item => layoutHref(item.href));
  return _$ssr(_tmpl$7, _$ssrHydrationKey() + _$ssrAttribute("aria-label", _$escape(props.label, true), false), _$escape(_$createComponent(For, {
    get each() {
      return [...entries().keys()];
    },
    children: key => {
      const entry = createMemo(previous => entries().get(key) ?? previous);
      return _$ssr(_tmpl$8, _$ssrHydrationKey(), _$ssrAttribute("href", _$escape(entry().identity, true), false) + _$ssrAttribute("aria-current", _$escape(currentLink(entry().item.current), true), false), _$escape(entry().item.label));
    }
  })));
}
function NavigationGroups(props) {
  const entries = keyedNavigation(() => props.groups, group => group.label);
  return _$createComponent(For, {
    get each() {
      return [...entries().keys()];
    },
    children: key => {
      const entry = createMemo(previous => entries().get(key) ?? previous);
      return _$ssr(_tmpl$9, _$ssrHydrationKey(), _$escape(entry().identity), _$escape(_$createComponent(NavigationList, {
        get items() {
          return entry().item.items;
        },
        get label() {
          return entry().identity;
        }
      })));
    }
  });
}
export function Navigation(props) {
  const variant = createMemo(() => choice(props.variant === undefined ? 'inline' : props.variant, ['inline', 'rail'], '$.variant'));
  return _$ssr(_tmpl$0, _$ssrHydrationKey(), _$ssrAttribute("aria-label", _$escape(props.label, true), false) + _$ssrAttribute("data-variant", _$escape(variant(), true), false), _$escape(_$createComponent(Show, {
    get when() {
      return props.groups;
    },
    get fallback() {
      return _$createComponent(NavigationList, {
        get items() {
          return props.items;
        }
      });
    },
    get children() {
      return _$createComponent(NavigationGroups, {
        get groups() {
          return props.groups;
        }
      });
    }
  })));
}
export function Breadcrumbs(props) {
  return _$ssr(_tmpl$1, _$ssrHydrationKey(), _$ssrAttribute("aria-label", props.label === undefined ? "Breadcrumbs" : _$escape(props.label, true), false), _$escape(_$createComponent(Index, {
    get each() {
      return props.items;
    },
    children: item => _$ssr(_tmpl$11, _$ssrHydrationKey(), _$escape(_$createComponent(Show, {
      get when() {
        return item().href !== undefined;
      },
      get fallback() {
        return _$ssr(_tmpl$12, _$ssrHydrationKey() + _$ssrAttribute("aria-current", _$escape(currentLink(item().current), true), false), _$escape(item().label));
      },
      get children() {
        return _$ssr(_tmpl$10, _$ssrHydrationKey() + _$ssrAttribute("href", _$escape(layoutHref(item().href), true), false) + _$ssrAttribute("aria-current", _$escape(currentLink(item().current), true), false), _$escape(item().label));
      }
    })))
  })));
}
export function Stack(props) {
  return _$ssr(_tmpl$13, _$ssrHydrationKey(), _$escape(props.children));
}
export function Cluster(props) {
  return _$ssr(_tmpl$14, _$ssrHydrationKey(), _$escape(props.children));
}
export function Grid(props) {
  const columns = createMemo(() => choice(props.columns === undefined ? 2 : props.columns, [1, 2, 3, 4], '$.columns'));
  return _$ssr(_tmpl$15, _$ssrHydrationKey(), _$ssrAttribute("data-columns", _$escape(columns(), true), false), _$escape(props.children));
}
export function SplitPane(props) {
  const direction = createMemo(() => choice(props.orientation === undefined ? 'horizontal' : props.orientation, ['horizontal', 'vertical'], '$.orientation'));
  const secondary = resolveChildren(() => props.secondary);
  const hasSecondary = () => hasSlot(secondary());
  const sizing = createMemo(() => hasSecondary() ? splitResize(props.resize) : undefined);
  const style = () => {
    const size = sizing();
    return size ? {
      '--ts-split-primary': `${size.value}fr`,
      '--ts-split-secondary': `${100 - size.value}fr`
    } : undefined;
  };
  function resizeInput(event) {
    const input = event.currentTarget;
    sizing()?.onChange(input.valueAsNumber);
    // The native thumb moves before the host accepts the new controlled value.
    const committed = sizing();
    if (committed && input.valueAsNumber !== committed.value) input.valueAsNumber = committed.value;
  }
  return _$ssr(_tmpl$17, _$ssrHydrationKey(), _$ssrAttribute("data-orientation", _$escape(direction(), true), false) + _$ssrAttribute("data-secondary", hasSecondary() ? "present" : _$escape(undefined, true), false), _$ssrStyle(style()), _$escape(props.children), _$escape(_$createComponent(Show, {
    get when() {
      return hasSecondary();
    },
    get children() {
      return _$ssr(_tmpl$16, _$ssrHydrationKey(), _$escape(secondary()));
    }
  })), _$escape(_$createComponent(Show, {
    get when() {
      return sizing();
    },
    children: size => _$ssr(_tmpl$18, _$ssrHydrationKey(), _$escape(size().label), _$ssrAttribute("min", _$escape(size().min, true), false) + _$ssrAttribute("max", _$escape(size().max, true), false) + _$ssrAttribute("value", _$escape(size().value, true), false))
  })));
}
export function Toolbar(props) {
  return _$ssr(_tmpl$19, _$ssrHydrationKey(), _$ssrAttribute("role", props.label === undefined ? _$escape(undefined, true) : "group", false) + _$ssrAttribute("aria-label", _$escape(props.label, true), false), _$escape(props.children));
}
export function Disclosure(props) {
  return _$ssr(_tmpl$20, _$ssrHydrationKey(), _$ssrAttribute("open", props.open, true), _$escape(props.summary), _$escape(props.children));
}
export function Separator() {
  return _$ssr(_tmpl$21, _$ssrHydrationKey());
}
