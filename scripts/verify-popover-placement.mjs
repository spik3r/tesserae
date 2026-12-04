import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createElement as h} from 'react';
import {renderToString as renderReact} from 'react-dom/server';
import {createComponent} from 'solid-js';
import {generateHydrationScript, renderToString as renderSolid, ssr, ssrHydrationKey} from 'solid-js/web';
import {Popover as ReactPopover} from 'tesserae/react/ui';
import {Popover as SolidPopover} from 'tesserae/solid/ui';

const [flag, manifest, ...extra] = process.argv.slice(2);
if (flag !== '--deps-manifest' || !manifest || !isAbsolute(manifest) || extra.length) {
  throw new TypeError('Usage: node scripts/verify-popover-placement.mjs --deps-manifest /path/to/package.json (esbuild and playwright)');
}
const require = createRequire(manifest);
const {build} = require('esbuild');
const {chromium} = require('playwright');
const root = new URL('../', import.meta.url);
const css = readFileSync(new URL('common/framework.css', root), 'utf8');
const props = {id: 'filters', label: 'Filters', anchored: true};
const fields = '<label>Find records<input name="query"></label><button type="submit">Apply</button>';
const reactForm = `h('form', null, h('label', null, 'Find records', h('input', {name:'query'})),
  h('button', {type:'submit'}, 'Apply'))`;
const views = {
  React: {
    html: renderReact(h(ReactPopover, props, h('form', null,
      h('label', null, 'Find records', h('input', {name:'query'})), h('button', {type:'submit'}, 'Apply')))),
    script: `
      import {createElement as h} from 'react';
      import {hydrateRoot} from 'react-dom/client';
      import {Popover} from 'tesserae/react/ui';
      const root = hydrateRoot(document.querySelector('#host'), h(Popover, ${JSON.stringify(props)}, ${reactForm}));
      window.disposeFixture = () => root.unmount();
    `,
  },
  Solid: {
    html: renderSolid(() => createComponent(SolidPopover, {
      ...props, get children() { return ssr(['<form', '>' + fields + '</form>'], ssrHydrationKey()); },
    })),
    bootstrap: generateHydrationScript(),
    script: `
      import {createComponent} from 'solid-js';
      import {getNextElement, hydrate, template} from 'solid-js/web';
      import {Popover} from 'tesserae/solid/ui';
      const form = template(${JSON.stringify('<form>' + fields + '</form>')});
      window.disposeFixture = hydrate(() => createComponent(Popover, {
        ...${JSON.stringify(props)}, get children() { return getNextElement(form); },
      }), document.querySelector('#host'));
    `,
  },
};

function fixture(view, dir, edge, scroll, tall) {
  const block = edge === 'bottom' ? 'inset-block-end: 6px' : 'inset-block-start: 56px';
  const inline = edge === 'bottom' ? 'inset-inline-end: 6px' : 'inset-inline-start: 12px';
  return `<!doctype html><html dir="${dir}"><style>${css}
    #scroller {position:fixed; ${block}; ${inline}; overflow:auto; inline-size:108px; block-size:90px}
    ${scroll ? '#host {min-block-size:240px}' : '#scroller {block-size:auto}'}
    form {min-inline-size: min(14rem, 70vw); min-block-size: 5rem}
    ${tall ? 'form {min-block-size:420px}' : ''}
    label {display:block}
    </style>${view.bootstrap ?? ''}<main class="ts-scope"><div id="scroller"><div id="host">${view.html}</div></div></main>`;
}

async function measure(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('#filters').getBoundingClientRect().toJSON();
    const anchor = document.querySelector('.ts-popover-trigger').getBoundingClientRect().toJSON();
    const {clientWidth, clientHeight, scrollWidth} = document.documentElement;
    return {panel, anchor, clientWidth, clientHeight, scrollWidth};
  });
}

function near(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) <= 1, `${message}: ${actual} vs. ${expected}`);
}

function centered({panel, clientWidth, clientHeight}) {
  near(panel.left + panel.width / 2, clientWidth / 2, 'centered horizontally');
  near(panel.top + panel.height / 2, clientHeight / 2, 'centered vertically');
}

const browser = await chromium.launch();
try {
  for (const [framework, view] of Object.entries(views)) {
    const {outputFiles: [bundle]} = await build({bundle: true, platform: 'browser', format: 'iife', write: false,
      stdin: {contents: view.script, resolveDir: fileURLToPath(root)}});
    for (const dir of ['ltr', 'rtl']) {
      for (const [width, height, edge, scroll, fallback] of [
        [360, 640, 'top', true, false], [240, 220, 'bottom', false, false],
        [1280, 720, 'top', false, false], [1440, 900, 'bottom', false, false],
        [1920, 1080, 'top', false, true],
      ]) {
        const page = await browser.newPage({viewport: {width, height}});
        try {
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          page.on('console', event => { if (event.type() === 'error') errors.push(event.text()); });
          page.setDefaultTimeout(6000);
          await page.setContent(fixture(view, dir, edge, scroll, height < 300 && !fallback));
          await page.evaluate(fallback => {
            if (fallback) window.ResizeObserver = undefined;
            const panel = document.querySelector('#filters');
            window.initialPanel = panel;
            panel.querySelector('form').addEventListener('submit', event => {
              event.preventDefault();
              window.query = new FormData(event.currentTarget).get('query');
            });
            window.placementListeners = new Set();
            const {addEventListener, removeEventListener} = window;
            window.addEventListener = function(type, listener, ...options) {
              if (type === 'scroll' || type === 'resize') placementListeners.add(type);
              return addEventListener.call(this, type, listener, ...options);
            };
            window.removeEventListener = function(type, listener, ...options) {
              if (type === 'scroll' || type === 'resize') placementListeners.delete(type);
              return removeEventListener.call(this, type, listener, ...options);
            };
          }, fallback);
          const trigger = page.getByRole('button', {name:'Filters'});
          const panel = page.getByRole('region', {name:'Filters'});
          const input = panel.getByRole('textbox', {name:'Find records'});
          await trigger.focus();
          await page.keyboard.press('Enter');
          await panel.waitFor();
          centered(await measure(page));
          await page.addScriptTag({content: bundle.text});
          await page.waitForFunction(() => window.disposeFixture);
          if (!fallback) await page.waitForFunction(() => placementListeners.size === 2);
          const {panel: box, anchor, clientWidth, clientHeight, scrollWidth} = await measure(page);
          assert.equal(await panel.evaluate(node => node === window.initialPanel), true, 'hydration reuses the open panel');
          assert.equal(scrollWidth, clientWidth);
          assert.ok(box.left >= 0 && box.right <= clientWidth + 1 && box.top >= 0 && box.bottom <= clientHeight + 1);
          if (fallback) centered({panel:box, clientWidth, clientHeight});
          else if (edge === 'bottom') {
            near(box.bottom + 6, anchor.top, 'opens above a bottom-edge trigger');
            const inlineOverlap = Math.min(box.right, anchor.right) - Math.max(box.left, anchor.left);
            assert.ok(inlineOverlap > 6, 'stays next to the inline-end trigger');
            if (height < 300) assert.ok(await panel.evaluate(node => node.scrollHeight > node.clientHeight));
          } else {
            near(box.top, anchor.bottom + 6, 'opens below the trigger');
            near(dir === 'rtl' ? box.right : box.left, dir === 'rtl' ? anchor.right : anchor.left, 'follows inline start');
          }

          await page.keyboard.press('Tab');
          assert.equal(await input.evaluate(node => node === document.activeElement), true);
          await input.fill('parts');
          await page.keyboard.press('Enter');
          assert.equal(await page.evaluate(() => window.query), 'parts');
          await page.keyboard.press('Escape');
          await panel.waitFor({state:'hidden'});
          await page.waitForFunction(() => placementListeners.size === 0);
          assert.equal(await page.locator('#filters').evaluate(node => node.style.left), '');
          assert.equal(await trigger.evaluate(node => node === document.activeElement), true);

          await page.locator('#filters').evaluate(node => {
            node.addEventListener('beforetoggle', () => {
              requestAnimationFrame(() => { window.firstFramePosition = node.style.left; });
            }, {once:true});
          });
          await trigger.click();
          await panel.waitFor();
          await page.waitForFunction(() => window.firstFramePosition !== undefined);
          assert.equal(await page.evaluate(() => Boolean(window.firstFramePosition)), !fallback);
          await page.mouse.click(1, 1);
          await panel.waitFor({state:'hidden'});
          await page.waitForFunction(() => placementListeners.size === 0);
          await trigger.click();
          await panel.waitFor();
          if (!fallback) await page.waitForFunction(() => placementListeners.size === 2);
          if (scroll) {
            await page.setViewportSize({width: width - 40, height: height - 40});
            await page.waitForFunction(expected => document.querySelector('#filters').style
              .getPropertyValue('--ts-overlay-width') === expected, `${width - 52}px`);
            const resized = await measure(page);
            assert.ok(resized.panel.right <= resized.clientWidth);
            await input.focus();
            const scroller = page.locator('#scroller');
            await scroller.evaluate(node => { node.scrollTop = 26; });
            await page.waitForFunction(previous => document.querySelector('#filters').getBoundingClientRect().top < previous, box.top);
            const partial = await measure(page);
            near(partial.panel.top, partial.anchor.bottom + 6, 'follows a partly clipped trigger');
            await scroller.evaluate(node => { node.scrollTop = 95; });
            await panel.waitFor({state:'hidden'});
            await page.waitForFunction(() => placementListeners.size === 0);
            assert.equal(await scroller.evaluate(node => node.scrollTop), 95);
            assert.equal(await trigger.evaluate(node => node === document.activeElement), true);
            await scroller.evaluate(node => { node.scrollTop = 0; });
            await trigger.click();
            await page.waitForFunction(() => placementListeners.size === 2);
          }
          await page.evaluate(() => window.disposeFixture());
          await page.waitForFunction(() => placementListeners.size === 0);
          assert.deepEqual(errors, []);
          console.log(`PASS ${framework} ${dir} ${width}x${height} ${edge}${fallback ? ' with centered fallback' : ''}`);
        } finally {
          await page.close();
        }
      }
    }
  }
  console.log(`Chromium ${browser.version()}`);
} finally {
  await browser.close();
}
