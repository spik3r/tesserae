import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';

const [flag, manifest, ...extra] = process.argv.slice(2);
if (flag !== '--deps-manifest' || !manifest || !isAbsolute(manifest) || extra.length) {
  throw new TypeError('Usage: node scripts/verify-tooltip-placement.mjs --deps-manifest /path/to/package.json (esbuild and playwright)');
}
const require = createRequire(manifest);
const {build} = require('esbuild');
const {chromium} = require('playwright');
const root = new URL('../', import.meta.url);
const css = readFileSync(new URL('common/framework.css', root), 'utf8');
const props = JSON.stringify({id:'details-help', label:'Help', text:`Review details ${'unbroken'.repeat(12)}`});
const views = {
  React: `
    import {createElement} from 'react';
    import {createRoot} from 'react-dom/client';
    import {Tooltip} from 'tesserae/react/ui';
    createRoot(document.querySelector('main')).render(createElement(Tooltip, ${props}));
  `,
  Solid: `
    import {createComponent} from 'solid-js';
    import {render} from 'solid-js/web';
    import {Tooltip} from 'tesserae/solid/ui';
    render(() => createComponent(Tooltip, ${props}), document.querySelector('main'));
  `,
};

const browser = await chromium.launch();
try {
  for (const [framework, contents] of Object.entries(views)) {
    const {outputFiles: [bundle]} = await build({bundle: true, platform: 'browser', format: 'iife', write: false,
      stdin: {contents, resolveDir: fileURLToPath(root)}});
    for (const dir of ['ltr', 'rtl']) {
      for (const placement of ['top', 'bottom']) {
        const page = await browser.newPage({viewport: {width: 390, height: 800}});
        try {
          page.setDefaultTimeout(6000);
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          await page.setContent(`<!doctype html><html dir="${dir}"><style>${css}
            body {min-height: 1600px}
            main {position:absolute; inset-inline:16px; top:${placement === 'top' ? '80px' : 'calc(100vh - 58px)'}; text-align:center}
            @media (max-width: 500px) { main {text-align:end} }
            </style><main class="ts-scope"></main>`);
          await page.addScriptTag({content: bundle.text});
          const button = page.getByRole('button', {name:'Help'});
          const tip = page.getByRole('tooltip');
          await button.waitFor();
          const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const geometry = () => tip.evaluate(node => {
            const {left, right, top, bottom} = node.getBoundingClientRect();
            const anchor = node.parentElement.querySelector('button').getBoundingClientRect().toJSON();
            const {clientWidth: width, clientHeight: height, scrollWidth} = document.documentElement;
            return {left, right, top, bottom, anchor, width, height, scrollWidth, wrapped: node.scrollWidth <= node.clientWidth};
          });
          function fits(rect) {
            assert.ok(rect.left >= 0 && rect.right <= rect.width, JSON.stringify(rect));
            assert.ok(rect.top >= 0 && rect.bottom <= rect.height, JSON.stringify(rect));
            assert.equal(rect.scrollWidth, rect.width, 'tooltip adds no horizontal page overflow');
            assert.equal(rect.wrapped, true, 'unbroken tooltip text wraps');
          }

          await page.keyboard.press('Tab');
          await tip.waitFor();
          await settle();
          assert.equal(await button.getAttribute('aria-describedby'), await tip.getAttribute('id'));
          const rect = await geometry();
          fits(rect);
          if (placement === 'bottom') assert.equal(rect.bottom, rect.anchor.top, 'tooltip flips above without a gap');
          else assert.equal(rect.top, rect.anchor.bottom, 'tooltip touches the trigger below');
          await page.keyboard.press('Escape');
          await tip.waitFor({state:'hidden'});
          assert.equal(await button.evaluate(node => node === document.activeElement), true);
          await button.evaluate(node => node.blur());
          const pathX = (Math.max(rect.left, rect.anchor.left) + Math.min(rect.right, rect.anchor.right)) / 2;
          await page.mouse.move(pathX, (rect.anchor.top + rect.anchor.bottom) / 2);
          await tip.waitFor();
          await page.mouse.move(pathX, (rect.top + rect.bottom) / 2, {steps: 12});
          assert.equal(await tip.evaluate(node => node.matches(':hover')), true);
          await page.keyboard.press('Escape');
          await tip.waitFor({state:'hidden'});
          await page.mouse.move(1, 1);
          await button.focus();
          await tip.waitFor();
          if (placement === 'bottom') {
            await page.evaluate(() => window.scrollTo(0, 180));
            await settle();
            const afterScroll = await geometry();
            fits(afterScroll);
            assert.equal(afterScroll.top, afterScroll.anchor.bottom, 'scrolling repositions the visible tooltip');
          }
          await page.setViewportSize({width: 1280, height: 800});
          await settle();
          fits(await geometry());
          const visibleScroll = await page.evaluate(() => window.scrollY);
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          await tip.waitFor({state:'hidden'});
          assert.ok(await button.evaluate(node => node.getBoundingClientRect().bottom <= 0), 'trigger is fully offscreen');
          assert.equal(await button.evaluate(node => node === document.activeElement), true);
          await page.setViewportSize({width: 390, height: 800});
          await settle();
          const pageWidth = await page.evaluate(() => {
            const {clientWidth, scrollWidth} = document.documentElement;
            return {clientWidth, scrollWidth};
          });
          assert.deepEqual(pageWidth, {clientWidth: 390, scrollWidth: 390}, 'hidden tooltip adds no overflow after resize');
          assert.equal(await tip.isVisible(), false);
          await page.evaluate(top => window.scrollTo(0, top), visibleScroll);
          await tip.waitFor();
          fits(await geometry());
          assert.deepEqual(errors, []);
          console.log(`PASS: ${framework} ${dir} ${placement}, Chromium ${browser.version()}`);
        } finally {
          await page.close();
        }
      }
    }
  }
} finally {
  await browser.close();
}
