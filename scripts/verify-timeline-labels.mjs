import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {isAbsolute} from 'node:path';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {createComponent} from 'solid-js';
import {renderToString as renderSolid} from 'solid-js/web';
import {TimelineChart as ReactTimeline} from 'tesserae/react/ui';
import {TimelineChart as SolidTimeline} from 'tesserae/solid/ui';

const [flag, manifest, ...extra] = process.argv.slice(2);
if (flag !== '--playwright-manifest' || !manifest || !isAbsolute(manifest) || extra.length) {
  throw new TypeError('Usage: node scripts/verify-timeline-labels.mjs --playwright-manifest /path/to/package.json');
}
const {chromium} = createRequire(manifest)('playwright');
const css = readFileSync(new URL('../common/framework.css', import.meta.url), 'utf8');
const dateLabels = [
  'Thursday, 26 November 2026, 10:00', 'Friday, 27 November 2026, 10:00',
  'Saturday, 28 November 2026, 10:00', 'Sunday, 29 November 2026, 10:00',
  'Monday, 30 November 2026, 10:00', 'Tuesday, 1 December 2026, 10:00',
  'Wednesday, 2 December 2026, 10:00', 'Thursday, 3 December 2026, 10:00',
];
const scenarios = [[1, [0]], [2, [0, 1]], [3, [0, 1, 2]], [4, [0, 1, 3]], [8, [0, 3, 7]]];
const renderers = {
  React: props => renderToString(createElement(ReactTimeline, props)),
  Solid: props => renderSolid(() => createComponent(SolidTimeline, props)),
};

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const [framework, render] of Object.entries(renderers)) {
    for (const [count, selected] of scenarios) {
      const labels = dateLabels.slice(0, count);
      const points = labels.map((label, index) => ({label, current: 110 + index, previous: 100 - index}));
      const markup = render({label: 'Throughput', variant: 'area', periods: [{id: 'week', label: 'Week', points}]});
      for (const width of [360, 768, 1280, 1440, 1920]) {
        await page.setViewportSize({width, height: 900});
        await page.setContent(`<!doctype html><style>${css} main {margin-inline:auto; max-width:64rem}</style>
          <main class="ts-scope">${markup}</main>`);
        for (const direction of ['ltr', 'rtl']) {
          await page.locator('main').evaluate((node, dir) => {node.dir = dir;}, direction);
          const layout = await page.locator('.ts-timeline-buckets').evaluate(axis => {
            const svg = axis.parentElement.querySelector('.ts-timeline-plot > svg');
            const plot = svg.getBoundingClientRect().toJSON();
            const previous = svg.querySelector('.ts-timeline-previous path');
            return {
              direction: getComputedStyle(axis).direction,
              plot,
              previous: getComputedStyle(previous).strokeDasharray,
              area: svg.querySelector('.ts-timeline-fill')?.getAttribute('d'),
              current: svg.querySelector('.ts-timeline-current path').getAttribute('d'),
              labels: [...axis.children].map(node => {
                const {left, right} = node.getBoundingClientRect();
                const anchor = node.dataset.edge === 'start' ? left : node.dataset.edge === 'end' ? right : (left + right) / 2;
                return {label: node.textContent, left, right, anchor, overflow: getComputedStyle(node).textOverflow};
              }),
            };
          });
          const context = `${framework} / ${count} buckets / ${width}px / ${direction}`;
          assert.equal(layout.direction, 'ltr', context);
          assert.match(layout.previous, /^1px,\s*5px$/u, context);
          assert.equal(Boolean(layout.area), count > 1, context);
          assert.match(layout.current, count === 1 ? /^M300\.00,/u : /^M0\.00,.* L600\.00,/u, context);
          assert.deepEqual(layout.labels.map(item => item.label), selected.map(index => labels[index]), context);
          for (const [index, label] of layout.labels.entries()) {
            const position = count === 1 ? .5 : selected[index] / (count - 1);
            assert.ok(Math.abs(label.anchor - (layout.plot.left + position * layout.plot.width)) < 1, context);
            assert.ok(label.left >= layout.plot.left - 1 && label.right <= layout.plot.right + 1, context);
            assert.equal(label.overflow, 'ellipsis', context);
            if (index) assert.ok(label.left - layout.labels[index - 1].right >= 5, context);
          }
          const table = page.locator('.ts-timeline-table');
          await table.evaluate(node => {node.open = true;});
          assert.deepEqual(await page.getByRole('rowheader').allTextContents(), labels, context);
          await table.evaluate(node => {node.open = false;});
        }
      }
    }
    console.log(`PASS: ${framework} timeline labels in Chromium ${browser.version()} at 360, 768, 1280, 1440 and 1920 CSS px, LTR and RTL.`);
  }
} finally {
  await browser.close();
}
