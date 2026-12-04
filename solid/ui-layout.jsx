import { children as resolveChildren, createMemo, For, Index, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { currentLink, hasSlot, layoutHref, navigationKeys, shellAttributes, splitResize } from '../common/ui-layout.js';
import { choice, metricHeadingTag } from '../common/validation.js';

export function AppShell(props) {
  const attributes = createMemo(() => shellAttributes(props));
  const rail = resolveChildren(() => props.rail);
  return (
    <div class="ts-scope ts-app-shell" {...attributes()}>
      <Show when={hasSlot(rail())}><div class="ts-app-rail">{rail()}</div></Show>
      <div class="ts-app-content">{props.children}</div>
    </div>
  );
}

export function PageLayout(props) {
  const tag = createMemo(() => choice(props.as === undefined ? 'main' : props.as, ['main', 'section', 'div'], '$.as'));
  return <Dynamic component={tag()} class="ts-page-layout" aria-label={props.label}>{props.children}</Dynamic>;
}

export function PageHeader(props) {
  const heading = createMemo(() => metricHeadingTag(props.headingLevel === undefined ? 1 : props.headingLevel));
  const actions = resolveChildren(() => props.actions);
  return (
    <header class="ts-page-header">
      <div class="ts-page-header-copy">
        <Dynamic component={heading()}>{props.title}</Dynamic>
        <Show when={props.description}><p>{props.description}</p></Show>
      </div>
      <Show when={hasSlot(actions())}><div class="ts-page-header-actions">{actions()}</div></Show>
    </header>
  );
}

export function PageFooter(props) {
  return <footer class="ts-page-footer">{props.children}</footer>;
}

function keyedNavigation(items, identify) {
  return createMemo(() => new Map(navigationKeys(items() ?? [], identify).map(entry => [entry.key, entry])));
}

function NavigationList(props) {
  const entries = keyedNavigation(() => props.items, item => layoutHref(item.href));
  return (
    <ul aria-label={props.label}>
      <For each={[...entries().keys()]}>{key => {
        const entry = createMemo(previous => entries().get(key) ?? previous);
        return <li><a href={entry().identity} aria-current={currentLink(entry().item.current)}>{entry().item.label}</a></li>;
      }}</For>
    </ul>
  );
}

function NavigationGroups(props) {
  const entries = keyedNavigation(() => props.groups, group => group.label);
  return <For each={[...entries().keys()]}>{key => {
    const entry = createMemo(previous => entries().get(key) ?? previous);
    return <div class="ts-navigation-group">
      <p class="ts-navigation-group-title">{entry().identity}</p>
      <NavigationList items={entry().item.items} label={entry().identity} />
    </div>;
  }}</For>;
}

export function Navigation(props) {
  const variant = createMemo(() => choice(props.variant === undefined ? 'inline' : props.variant, ['inline', 'rail'], '$.variant'));
  return (
    <nav class="ts-navigation" aria-label={props.label} data-variant={variant()}>
      <Show when={props.groups} fallback={<NavigationList items={props.items} />}>
        <NavigationGroups groups={props.groups} />
      </Show>
    </nav>
  );
}

export function Breadcrumbs(props) {
  return (
    <nav class="ts-breadcrumbs" aria-label={props.label === undefined ? 'Breadcrumbs' : props.label}>
      <ol>
        <Index each={props.items}>{item => (
          <li>
            <Show when={item().href !== undefined} fallback={<span aria-current={currentLink(item().current)}>{item().label}</span>}>
              <a href={layoutHref(item().href)} aria-current={currentLink(item().current)}>{item().label}</a>
            </Show>
          </li>
        )}</Index>
      </ol>
    </nav>
  );
}

export function Stack(props) {
  return <div class="ts-stack">{props.children}</div>;
}

export function Cluster(props) {
  return <div class="ts-cluster">{props.children}</div>;
}

export function Grid(props) {
  const columns = createMemo(() => choice(props.columns === undefined ? 2 : props.columns, [1, 2, 3, 4], '$.columns'));
  return <div class="ts-layout-grid" data-columns={columns()}>{props.children}</div>;
}

export function SplitPane(props) {
  const direction = createMemo(() => choice(props.orientation === undefined ? 'horizontal' : props.orientation,
    ['horizontal', 'vertical'], '$.orientation'));
  const secondary = resolveChildren(() => props.secondary);
  const hasSecondary = () => hasSlot(secondary());
  const sizing = createMemo(() => hasSecondary() ? splitResize(props.resize) : undefined);
  const style = () => {
    const size = sizing();
    return size ? {'--ts-split-primary': `${size.value}fr`, '--ts-split-secondary': `${100 - size.value}fr`} : undefined;
  };
  function resizeInput(event) {
    const input = event.currentTarget;
    sizing()?.onChange(input.valueAsNumber);
    // The native thumb moves before the host accepts the new controlled value.
    const committed = sizing();
    if (committed && input.valueAsNumber !== committed.value) input.valueAsNumber = committed.value;
  }
  return (
    <div class="ts-split-pane" data-orientation={direction()} data-secondary={hasSecondary() ? 'present' : undefined} style={style()}>
      <div class="ts-split-primary">{props.children}</div>
      <Show when={hasSecondary()}><div class="ts-split-secondary">{secondary()}</div></Show>
      <Show when={sizing()}>{size => (
        <label class="ts-split-resize">
          <span>{size().label}</span>
          <input type="range" min={size().min} max={size().max} value={size().value}
            onInput={resizeInput} />
        </label>
      )}</Show>
    </div>
  );
}

export function Toolbar(props) {
  return <div class="ts-toolbar" role={props.label === undefined ? undefined : 'group'} aria-label={props.label}>{props.children}</div>;
}

export function Disclosure(props) {
  return <details class="ts-disclosure" open={props.open}><summary>{props.summary}</summary>{props.children}</details>;
}

export function Separator() {
  return <hr class="ts-separator" />;
}
