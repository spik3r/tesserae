import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';

const [flag, manifest, ...extra] = process.argv.slice(2);
if (flag !== '--deps-manifest' || !manifest || !isAbsolute(manifest) || extra.length) {
  throw new TypeError('Usage: node scripts/verify-floating-row-menu.mjs --deps-manifest /path/to/package.json (esbuild and playwright)');
}
const require = createRequire(manifest);
const {build} = require('esbuild');
const {chromium} = require('playwright');
const root = new URL('../', import.meta.url);
const css = readFileSync(new URL('common/framework.css', root), 'utf8');
const host = `<!doctype html><style>${css}
#scroller {margin-top: 140px; height: 120px; width: 300px; overflow: auto}
#root .ts-action-menu-trigger {display: block; height: 40px; min-block-size: 0; padding: 0}
</style><main class="ts-scope"><button id="outside">Outside menu</button>
<div id="scroller"><div style="height:30px"></div><div id="root"></div><div style="height:700px"></div></div></main>`;
const items = `[{id:'review', label:'Review', onSelect() {}}, {id:'archive', label:'Archive', onSelect() {}}]`;
const views = {
  React: `
    import {createElement} from 'react';
    import {createRoot} from 'react-dom/client';
    import {RowActionMenu} from 'tesserae/react/ui';
    createRoot(document.getElementById('root')).render(createElement(RowActionMenu, {rowLabel: 'Sample', items: ${items}}));
  `,
  Solid: `
    import {createComponent} from 'solid-js';
    import {render} from 'solid-js/web';
    import {RowActionMenu} from 'tesserae/solid/ui';
    render(() => createComponent(RowActionMenu, {rowLabel: 'Sample', items: ${items}}), document.getElementById('root'));
  `,
};

const browser = await chromium.launch();
try {
  for (const [adapter, contents] of Object.entries(views)) {
    const {outputFiles: [bundle]} = await build({bundle:true, platform:'browser', format:'iife', write:false,
      stdin: {contents, resolveDir: fileURLToPath(root)}});
    for (const mode of ['native', 'no observer', 'no popover API']) {
      const page = await browser.newPage({viewport: {width: 390, height: 800}});
      try {
        page.setDefaultTimeout(6000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.setContent(host);
        if (mode === 'no observer') await page.evaluate(() => {window.IntersectionObserver = undefined;});
        if (mode === 'no popover API') await page.evaluate(() => {HTMLElement.prototype.showPopover = undefined;});
        await page.addScriptTag({content: bundle.text});
        const button = page.getByRole('button', {name:'Actions: Sample'});
        const menu = page.locator('[role=menu]');
        if (mode === 'no popover API') {
          // Chromium still applies its native attribute stylesheet when the method is stubbed.
          await menu.evaluate(node => node.removeAttribute('popover'));
        }
        const scroller = page.locator('#scroller');
        const select = name => page.getByRole('menuitem', {name});
        const active = locator => locator.evaluate(node => node === document.activeElement);
        const settle = () => page.evaluate(() => new Promise(resolve =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const scroll = amount => scroller.evaluate((node, top) => {node.scrollTop = top;}, amount);
        const scrollTop = () => scroller.evaluate(node => node.scrollTop);

        await button.focus();
        await page.keyboard.press('Shift+F10');
        await menu.waitFor();
        assert.equal(await active(select('Review')), true);
        assert.equal(await menu.evaluate(node => node.matches(':popover-open')), mode !== 'no popover API');
        await page.keyboard.press('ArrowDown');
        assert.equal(await active(select('Archive')), true);
        await page.keyboard.press('Escape');
        await menu.waitFor({state:'hidden'});
        assert.equal(await active(button), true);
        await button.click();
        await page.getByRole('button', {name:'Outside menu'}).click();
        await menu.waitFor({state:'hidden'});
        assert.equal(await button.getAttribute('aria-expanded'), 'false');

        if (mode !== 'no popover API') {
          await button.click();
          const edge = await button.evaluate(node => {
            const scroller = document.getElementById('scroller');
            return node.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top;
          });
          await scroll(edge - 20);
          await settle();
          assert.equal(await menu.isVisible(), true, 'partially visible trigger keeps its menu');

          await scroll(edge);
          const touching = await button.evaluate(node => ({
            bottom: node.getBoundingClientRect().bottom,
            clip: document.getElementById('scroller').getBoundingClientRect().top,
          }));
          assert.equal(touching.bottom, touching.clip, 'trigger touches an ancestor edge');
          assert.ok(touching.bottom > 0, 'trigger still lies within viewport coordinates');
          if (mode === 'native') {
            await menu.waitFor({state:'hidden'});
            assert.equal(await button.getAttribute('aria-expanded'), 'false');
            assert.equal(await button.evaluate(node => node.matches(':focus')), true);
          } else {
            await settle();
            assert.equal(await menu.isVisible(), true, 'native menu stays usable without an observer');
            await page.keyboard.press('Escape');
            await menu.waitFor({state:'hidden'});
          }
          if (mode === 'native') assert.equal(await scrollTop(), edge, 'automatic dismissal leaves the scroll position');
          await scroll(0);
          await button.click();
          await menu.waitFor();
          await page.keyboard.press('Escape');
          await menu.waitFor({state:'hidden'});
        }
        assert.deepEqual(errors, []);
        console.log(`PASS: ${adapter} (${mode}), Chromium ${browser.version()}`);
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
