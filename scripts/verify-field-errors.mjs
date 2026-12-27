import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {isAbsolute} from 'node:path';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {createComponent} from 'solid-js';
import {renderToString as renderSolid} from 'solid-js/web';
import {Input as ReactInput} from 'tesserae/react/ui';
import {Input as SolidInput} from 'tesserae/solid/ui';

const [flag, manifest, ...extra] = process.argv.slice(2);
if (flag !== '--playwright-manifest' || !manifest || !isAbsolute(manifest) || extra.length) {
  throw new TypeError('Usage: node scripts/verify-field-errors.mjs --playwright-manifest /path/to/package.json');
}
const {chromium} = createRequire(manifest)('playwright');
const css = readFileSync(new URL(import.meta.resolve('tesserae/framework.css')), 'utf8');
const renderers = {
  React: props => renderToString(createElement(ReactInput, props)),
  Solid: props => renderSolid(() => createComponent(SolidInput, props)),
};
const labels = ['Replacement filename', 'Replacement filename for the annual environmental impact review'];
const files = ['report.pdf', 'NorthernDistrictEnvironmentalAssessmentAndRegulatoryReviewCommittee2026.pdf'];
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_EXECUTABLE_PATH});
try {
  const page = await browser.newPage();
  const overflow = [];
  for (const width of [320, 360, 1024]) {
    await page.setViewportSize({width, height: 700});
    for (const [framework, render] of Object.entries(renderers)) {
      for (const dir of ['ltr', 'rtl']) for (const label of labels) for (const file of files) {
        const error = `File already exists: ${file}`;
        const html = render({id: 'filename', name: 'file', label, error});
        await page.setContent(`<!doctype html><style>${css}</style><form class="ts-scope" dir="${dir}">${html}</form>`);
        await page.keyboard.press('Tab');
        await page.keyboard.type('updated.pdf');
        const input = page.getByRole('textbox', {name: label, exact: true});
        const result = await input.evaluate(node => {
          const message = document.getElementById(node.getAttribute('aria-describedby'));
          const {left, right} = node.getBoundingClientRect();
          return {
            left, right, pageWidth: document.documentElement.scrollWidth,
            textFits: message.scrollWidth <= message.clientWidth,
            error: message.textContent, invalid: node.getAttribute('aria-invalid'),
            focused: node.matches(':focus-visible'), value: new FormData(node.form).get(node.name),
          };
        });
        const {left, right, pageWidth, textFits, ...field} = result;
        assert.deepEqual(field, {error, invalid: 'true', focused: true, value: 'updated.pdf'});
        if (left < 0 || right > width || pageWidth > width || !textFits) {
          overflow.push({framework, width, dir, label, file, left, right, pageWidth, textFits});
        }
      }
    }
  }
  assert.deepEqual(overflow, []);
  console.log('React and Solid field errors fit in both directions and preserve keyboard input');
} finally {
  await browser.close();
}
