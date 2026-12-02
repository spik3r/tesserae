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
  return (
    <section class="ts-card ts-metric">
      <h2>{props.data.title}</h2>
      <p class="ts-value" lang={absentLanguage().lang} dir={absentLanguage().dir}>
        {props.data.displayValue}
        <Show when={props.data.state === 'value' && props.data.unit}>
          {' '}<small>{props.data.unit}</small>
        </Show>
      </p>
      <Show when={props.data.description}>
        <p>{props.data.description}</p>
      </Show>
    </section>
  );
}

function StatusCard(props) {
  return (
    <section class="ts-card">
      <h2>{props.data.title}</h2>
      <p class="ts-status" data-tone={props.data.tone}>{props.data.label}</p>
    </section>
  );
}

function ProgressCard(props) {
  const range = () => `${props.data.value} / ${props.data.max}`;
  return (
    <section class="ts-card">
      <h2>{props.data.title}</h2>
      <label>
        {props.data.label}
        <progress max={props.data.max} value={props.data.value}>{range()}</progress>
      </label>
      <p>{range()}</p>
    </section>
  );
}

function TableCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (
    <section class="ts-card ts-wide">
      <div class="ts-table-scroll" role="region" tabindex="0" aria-label={props.data.title}>
        <table>
          <caption>
            {props.data.title}
            <Show when={props.data.description}>
              {' '}<span class="ts-table-description">{props.data.description}</span>
            </Show>
          </caption>
          <thead>
            <tr><Index each={props.data.columns}>{column => <th scope="col">{column()}</th>}</Index></tr>
          </thead>
          <tbody>
            <Show when={props.data.rows.length} fallback={
              <tr><td colspan={props.data.columns.length} lang={english().lang} dir={english().dir}>No records</td></tr>
            }>
              <Index each={props.data.rows}>{row => (
                <tr>
                  <Index each={row()}>{(cell, index) => (
                    <Show when={props.data.rowHeaders && index === 0} fallback={<td>{cell()}</td>}>
                      <th scope="row">{cell()}</th>
                    </Show>
                  )}</Index>
                </tr>
              )}</Index>
            </Show>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Metric(props) {
  const component = checkedComponent(props, 'metric');
  const lang = createMemo(() => cardLanguage(props.lang));
  return <MetricCard data={component()} lang={lang()} />;
}

export function Status(props) {
  const component = checkedComponent(props, 'status');
  return <StatusCard data={component()} />;
}

export function Progress(props) {
  const component = checkedComponent(props, 'progress');
  return <ProgressCard data={component()} />;
}

export function Table(props) {
  const component = checkedComponent(props, 'table');
  const lang = createMemo(() => cardLanguage(props.lang));
  return <TableCard data={component()} lang={lang()} />;
}

const cards = { metric: MetricCard, status: StatusCard, progress: ProgressCard, table: TableCard };

export function Dashboard(props) {
  const model = createMemo(() => normalizeDashboard(props.model));
  const english = createMemo(() => englishAttributes(model().lang));
  const tag = createMemo(() => choice(props.as === undefined ? 'main' : props.as, ['main', 'section'], '$.as'));
  return (
    <Dynamic component={tag()} class="ts-page ts-dashboard" lang={model().lang} dir={model().dir}
      aria-label={tag() === 'section' ? model().title : undefined}
      data-theme={model().theme} data-mode={model().mode} data-density={model().density}>
      <header class="ts-header">
        <p class="ts-eyebrow" lang={model().defaultCategory ? english().lang : undefined}
          dir={model().defaultCategory ? english().dir : undefined}>{model().category}</p>
        <h1>{model().title}</h1>
        <Show when={model().subtitle}><p>{model().subtitle}</p></Show>
      </header>
      <div class="ts-grid">
        <Index each={model().components}>{component => (
          <Dynamic component={cards[component().type]} data={component()} lang={model().lang} />
        )}</Index>
      </div>
      <footer lang={model().defaultFooter ? english().lang : undefined}
        dir={model().defaultFooter ? english().dir : undefined}>{model().footer}</footer>
    </Dynamic>
  );
}
