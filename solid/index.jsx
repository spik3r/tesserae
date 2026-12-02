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
  return <Card data={data()} lang={lang()} sectionLang={lang()} headingTag={headingTag?.()} />;
}

function CardHeading(props) {
  const tag = () => props.standaloneTag ?? props.headings?.card ?? 'h2';
  return (
    <Show when={tag() !== 'h2'} fallback={<h2>{props.title}</h2>}>
      <Dynamic component={tag()} {...(props.headings ? {class: 'ts-card-heading'} : {})}>{props.title}</Dynamic>
    </Show>
  );
}

function MetricCard(props) {
  const absentLanguage = createMemo(() => props.data.state === 'value' ? {} : englishAttributes(props.lang));
  return (
    <section class="ts-card ts-metric" lang={props.sectionLang}>
      <CardHeading title={props.data.title} headings={props.headings} standaloneTag={props.headingTag} />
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
    <section class="ts-card" lang={props.sectionLang}>
      <CardHeading title={props.data.title} headings={props.headings} />
      <p class="ts-status" data-tone={props.data.tone}>{props.data.label}</p>
    </section>
  );
}

function ProgressCard(props) {
  const range = () => `${props.data.value} / ${props.data.max}`;
  return (
    <section class="ts-card" lang={props.sectionLang}>
      <CardHeading title={props.data.title} headings={props.headings} />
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
    <section class="ts-card ts-wide" lang={props.sectionLang}>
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

function SectionCard(props) {
  return (
    <section class="ts-card ts-wide" lang={props.sectionLang}>
      <CardHeading title={props.data.title} headings={props.headings} />
      <Index each={props.data.paragraphs}>{paragraph => <p>{paragraph()}</p>}</Index>
    </section>
  );
}

function CalloutCard(props) {
  return (
    <aside class="ts-card ts-callout ts-wide" lang={props.sectionLang}>
      <CardHeading title={props.data.title} headings={props.headings} />
      <p>{props.data.text}</p>
    </aside>
  );
}

function MetadataCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (
    <section class="ts-card ts-wide" lang={props.sectionLang}>
      <CardHeading title={props.data.title} headings={props.headings} />
      <dl class="ts-metadata">
        <Index each={props.data.entries}>{entry => <div><dt>{entry().label}</dt><dd>{entry().value}</dd></div>}</Index>
      </dl>
      <Show when={!props.data.entries.length}>
        <p lang={english().lang} dir={english().dir}>No metadata</p>
      </Show>
    </section>
  );
}

function GroupedTableCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  return (
    <section class="ts-card ts-wide ts-table-group" lang={props.sectionLang}>
      <CardHeading title={props.data.title} headings={props.headings} />
      <Show when={props.data.description}><p>{props.data.description}</p></Show>
      <Show when={props.data.groups.length} fallback={<p lang={english().lang} dir={english().dir}>No groups</p>}>
        <Index each={props.data.groups}>{group => <TableCard data={group()} lang={props.lang} />}</Index>
      </Show>
    </section>
  );
}

function RecommendationsCard(props) {
  const english = createMemo(() => englishAttributes(props.lang));
  const itemTag = () => props.headings?.item ?? 'h3';
  return (
    <section class="ts-card ts-wide" lang={props.sectionLang}>
      <CardHeading title={props.data.title} headings={props.headings} />
      <Show when={props.data.items.length} fallback={
        <p lang={english().lang} dir={english().dir}>No recommendations supplied</p>
      }>
        <ol class="ts-recommendations">
          <Index each={props.data.items}>{item => (
            <li>
              <Show when={itemTag() !== 'h3'} fallback={<h3>{item().title}</h3>}>
                <Dynamic component={itemTag()} class="ts-item-heading">{item().title}</Dynamic>
              </Show>
              <p>{item().action}</p>
              <Show when={item().rationale}>
                <p><strong lang={english().lang} dir={english().dir}>Rationale:</strong>{' '}{item().rationale}</p>
              </Show>
              <Show when={item().owner || item().status}>
                <dl class="ts-metadata">
                  <Show when={item().owner}>
                    <div><dt lang={english().lang} dir={english().dir}>Owner</dt><dd>{item().owner}</dd></div>
                  </Show>
                  <Show when={item().status}>
                    <div><dt lang={english().lang} dir={english().dir}>Status</dt><dd>{item().status}</dd></div>
                  </Show>
                </dl>
              </Show>
            </li>
          )}</Index>
        </ol>
      </Show>
    </section>
  );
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
  recommendations: RecommendationsCard,
};

function Presentation(props) {
  const model = () => props.model;
  const english = createMemo(() => englishAttributes(model().lang));
  const tag = createMemo(() => choice(props.as === undefined ? 'main' : props.as, ['main', 'section'], '$.as'));
  const headings = createMemo(() => pageHeadingTags(props.headingLevel));
  return (
    <Dynamic component={tag()} class={`ts-page ts-${model().kind}`} lang={model().lang} dir={model().dir}
      aria-label={tag() === 'section' ? model().title : undefined}
      data-theme={model().theme} data-mode={model().mode} data-density={model().density}>
      <header class="ts-header">
        <p class="ts-eyebrow" lang={model().defaultCategory ? english().lang : undefined}
          dir={model().defaultCategory ? english().dir : undefined}>{model().category}</p>
        <Show when={headings().title !== 'h1'} fallback={<h1>{model().title}</h1>}>
          <Dynamic component={headings().title} class="ts-page-heading">{model().title}</Dynamic>
        </Show>
        <Show when={model().subtitle}><p>{model().subtitle}</p></Show>
      </header>
      <div class="ts-grid">
        <Index each={model().components}>{component => (
          <Dynamic component={cards[component().type]} data={component()} lang={model().lang} headings={headings()} />
        )}</Index>
      </div>
      <footer lang={model().defaultFooter ? english().lang : undefined}
        dir={model().defaultFooter ? english().dir : undefined}>{model().footer}</footer>
    </Dynamic>
  );
}

export function Dashboard(props) {
  const model = createMemo(() => normalizeDashboard(props.model));
  return <Presentation model={model()} as={props.as} headingLevel={props.headingLevel} />;
}

export function Report(props) {
  const model = createMemo(() => normalizeReport(props.model));
  return <Presentation model={model()} as={props.as} headingLevel={props.headingLevel} />;
}
