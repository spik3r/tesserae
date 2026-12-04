import { createElement as h } from 'react';
import { currentLink, hasSlot, layoutHref, navigationKeys, shellAttributes, splitResize } from '../common/ui-layout.js';
import { choice, metricHeadingTag } from '../common/validation.js';

export function AppShell(props) {
  const {rail, children} = props;
  return h('div', {className: 'ts-scope ts-app-shell', ...shellAttributes(props)},
    hasSlot(rail) ? h('div', {className: 'ts-app-rail'}, rail) : null,
    h('div', {className: 'ts-app-content'}, children));
}

export function PageLayout({as = 'main', label, children}) {
  const tag = choice(as, ['main', 'section', 'div'], '$.as');
  return h(tag, {className: 'ts-page-layout', 'aria-label': label}, children);
}

export function PageHeader({title, description, headingLevel = 1, actions}) {
  return h('header', {className: 'ts-page-header'},
    h('div', {className: 'ts-page-header-copy'},
      h(metricHeadingTag(headingLevel), null, title),
      description ? h('p', null, description) : null),
    hasSlot(actions) ? h('div', {className: 'ts-page-header-actions'}, actions) : null);
}

export function PageFooter({children}) {
  return h('footer', {className: 'ts-page-footer'}, children);
}

function NavigationList({items, label}) {
  return h('ul', {'aria-label': label}, navigationKeys(items, item => layoutHref(item.href)).map(({key, identity: href, item}) =>
    h('li', {key}, h('a', {href, 'aria-current': currentLink(item.current)}, item.label))));
}

export function Navigation({label, items, groups, variant = 'inline'}) {
  const view = choice(variant, ['inline', 'rail'], '$.variant');
  return h('nav', {className: 'ts-navigation', 'aria-label': label, 'data-variant': view},
    groups === undefined
      ? h(NavigationList, {items})
      : navigationKeys(groups, group => group.label).map(({key, item: group}) => h('div', {key, className: 'ts-navigation-group'},
        h('p', {className: 'ts-navigation-group-title'}, group.label),
        h(NavigationList, {items: group.items, label: group.label}))));
}

export function Breadcrumbs({label = 'Breadcrumbs', items}) {
  return h('nav', {className: 'ts-breadcrumbs', 'aria-label': label},
    h('ol', null, items.map((item, index) => {
      const current = currentLink(item.current);
      const props = {'aria-current': current};
      return h('li', {key: index}, item.href === undefined
        ? h('span', props, item.label)
        : h('a', {...props, href: layoutHref(item.href)}, item.label));
    })));
}

export function Stack({children}) {
  return h('div', {className: 'ts-stack'}, children);
}

export function Cluster({children}) {
  return h('div', {className: 'ts-cluster'}, children);
}

export function Grid({columns = 2, children}) {
  const count = choice(columns, [1, 2, 3, 4], '$.columns');
  return h('div', {className: 'ts-layout-grid', 'data-columns': count}, children);
}

export function SplitPane({children, secondary, orientation = 'horizontal', resize}) {
  const direction = choice(orientation, ['horizontal', 'vertical'], '$.orientation');
  const hasSecondary = hasSlot(secondary);
  const sizing = hasSecondary ? splitResize(resize) : undefined;
  const style = sizing ? {'--ts-split-primary': `${sizing.value}fr`, '--ts-split-secondary': `${100 - sizing.value}fr`} : undefined;
  return h('div', {className: 'ts-split-pane', 'data-orientation': direction, 'data-secondary': hasSecondary ? 'present' : undefined, style},
    h('div', {className: 'ts-split-primary'}, children),
    hasSecondary ? h('div', {className: 'ts-split-secondary'}, secondary) : null,
    sizing ? h('label', {className: 'ts-split-resize'},
      h('span', null, sizing.label),
      h('input', {type: 'range', min: sizing.min, max: sizing.max, value: sizing.value,
        onChange: event => sizing.onChange(event.currentTarget.valueAsNumber)})) : null);
}

export function Toolbar({label, children}) {
  return h('div', {className: 'ts-toolbar', role: label === undefined ? undefined : 'group', 'aria-label': label}, children);
}

export function Disclosure({summary, open, children}) {
  return h('details', {className: 'ts-disclosure', open}, h('summary', null, summary), children);
}

export function Separator() {
  return h('hr', {className: 'ts-separator'});
}
