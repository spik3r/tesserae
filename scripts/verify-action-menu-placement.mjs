import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';

const [flag, manifest, ...extra] = process.argv.slice(2);
if (flag !== '--deps-manifest' || !manifest || !isAbsolute(manifest) || extra.length) {
  throw new TypeError('Usage: node scripts/verify-action-menu-placement.mjs --deps-manifest /path/to/package.json (esbuild and playwright)');
}
const require = createRequire(manifest);
const {build} = require('esbuild');
const {chromium} = require('playwright');
const root = new URL('../', import.meta.url);
const css = readFileSync(new URL('common/framework.css', root), 'utf8');
const props = `{label:'Actions', items:Array.from({length:24}, (_, index) =>
  ({id:String(index), label:index === 1 ? 'unbroken'.repeat(18) : 'Action ' + (index + 1), onSelect() {}}))}`;
const views = {
  React: `
    import {createElement} from 'react';
    import {createRoot} from 'react-dom/client';
    import {ActionMenu} from 'tesserae/react/ui';
    createRoot(document.querySelector('main')).render(createElement(ActionMenu, ${props}));
  `,
  Solid: `
    import {createComponent} from 'solid-js';
    import {render} from 'solid-js/web';
    import {ActionMenu} from 'tesserae/solid/ui';
    render(() => createComponent(ActionMenu, ${props}), document.querySelector('main'));
  `,
};

const browser = await chromium.launch();
try {
  for (const [framework, contents] of Object.entries(views)) {
    const {outputFiles: [bundle]} = await build({bundle: true, platform: 'browser', format: 'iife', write: false,
      stdin: {contents, resolveDir: fileURLToPath(root)}});
    for (const dir of ['ltr', 'rtl']) {
      for (const [width, height, edge] of [[390, 800, 'bottom'], [240, 220, 'bottom'], [390, 800, 'top'], [240, 220, 'top']]) {
        const page = await browser.newPage({viewport: {width, height}});
        try {
          page.setDefaultTimeout(6000);
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          await page.setContent(`<!doctype html><html dir="${dir}"><style>${css}
            body {min-height: 1600px}
            main {position:absolute; inset-inline:16px; top:${edge === 'bottom' ? 'calc(100vh - 58px)' : '16px'}; text-align:end}
            #following {position:fixed; inset-inline-start:0; inset-block-start:0}
            </style><main class="ts-scope"></main><button id="following">Following</button>`);
          await page.addScriptTag({content: bundle.text});
          const trigger = page.getByRole('button', {name:'Actions'});
          const menu = page.locator('[role=menu]');
          const active = locator => locator.evaluate(node => node === document.activeElement);
          const pageScroll = () => page.evaluate(() => window.scrollY);
          await trigger.focus();
          const initialScroll = await pageScroll();
          await page.keyboard.press('ArrowDown');
          await menu.waitFor();
          assert.equal(await active(page.getByRole('menuitem', {name:'Action 1', exact:true})), true);
          const layout = await menu.evaluate(node => {
            const {left, right, top, bottom} = node.getBoundingClientRect();
            const {clientWidth, clientHeight, scrollWidth} = document.documentElement;
            const anchor = node.parentElement.querySelector('button').getBoundingClientRect();
            return {left, right, top, bottom, clientWidth, clientHeight, scrollWidth,
              anchorTop: anchor.top, anchorBottom: anchor.bottom, fitsText: node.scrollWidth <= node.clientWidth,
              scrolls: node.scrollHeight > node.clientHeight};
          });
          assert.ok(layout.left >= 0 && layout.right <= layout.clientWidth, JSON.stringify(layout));
          assert.ok(layout.top >= 0 && layout.bottom <= layout.clientHeight, JSON.stringify(layout));
          assert.equal(layout.scrollWidth, layout.clientWidth, 'menu adds no horizontal page overflow');
          assert.equal(layout.fitsText, true, 'long menu text wraps horizontally');
          assert.equal(layout.scrolls, true, 'a long menu has its own scroll area');
          if (edge === 'bottom') assert.ok(layout.bottom <= layout.anchorTop, 'bottom-edge menu opens above');
          else assert.ok(layout.top >= layout.anchorBottom, 'top-edge menu opens below');
          await page.keyboard.press('ArrowDown');
          const longItem = page.getByRole('menuitem', {name:/^unbroken/});
          assert.equal(await active(longItem), true);
          await page.keyboard.press('End');
          const lastItem = page.getByRole('menuitem', {name:'Action 24', exact:true});
          assert.equal(await active(lastItem), true);
          assert.ok(await menu.evaluate(node => node.scrollTop > 0));
          const lastRect = await lastItem.boundingBox();
          const menuRect = await menu.boundingBox();
          assert.ok(lastRect.y + lastRect.height <= menuRect.y + menuRect.height + 1, 'focused last item is visible');
          assert.equal(await pageScroll(), initialScroll, 'arrow navigation scrolls only the menu');
          await page.keyboard.press('Escape');
          await menu.waitFor({state:'hidden'});
          assert.equal(await active(trigger), true);
          assert.equal(await pageScroll(), initialScroll, 'Escape does not scroll the page');

          await page.keyboard.press('Enter');
          await menu.waitFor();
          await page.keyboard.press('Tab');
          await menu.waitFor({state:'hidden'});
          assert.equal(await active(page.getByRole('button', {name:'Following'})), true);

          await trigger.click();
          await page.mouse.click(1, 1);
          await menu.waitFor({state:'hidden'});
          await trigger.click();
          const offscreenScroll = await page.evaluate(() => {
            window.scrollTo(0, document.documentElement.scrollHeight);
            return window.scrollY;
          });
          await menu.waitFor({state:'hidden'});
          assert.ok(await trigger.evaluate(node => node.getBoundingClientRect().bottom <= 0));
          assert.equal(await active(trigger), true, 'scroll dismissal restores focus from a menu item');
          assert.equal(await pageScroll(), offscreenScroll, 'scroll dismissal preserves scroll position');
          assert.deepEqual(errors, []);
          console.log(`PASS: ${framework} ${dir} ${edge} ${width}x${height}, Chromium ${browser.version()}`);
        } finally {
          await page.close();
        }
      }
    }
  }
} finally {
  await browser.close();
}
