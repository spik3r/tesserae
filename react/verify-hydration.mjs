import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {act} from 'react';
import {renderToString} from 'react-dom/server';

export async function withHydratedPage(element, verify) {
  const dom = new JSDOM(`<!doctype html><div id="root">${renderToString(element)}</div>`);
  const {window} = dom;
  const container = window.document.getElementById('root');
  const page = container.firstElementChild;
  const titleSelector = '.ts-header > :is(h1, h2, h3, h4)';
  const heading = container.querySelector(titleSelector);
  const errors = [];
  const consoleError = console.error;
  console.error = (...messages) => errors.push(messages);
  globalThis.window = window;
  globalThis.document = window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const {hydrateRoot} = await import('react-dom/client');
    await act(async () => {
      root = hydrateRoot(container, element, {onRecoverableError: error => errors.push(error)});
    });
    assert.equal(container.firstElementChild, page);
    assert.ok(heading, 'page has a native title before hydration');
    assert.equal(container.querySelector(titleSelector), heading);
    const update = nextElement => act(async () => { root.render(nextElement); });
    await verify({container, page, heading, update});
  } finally {
    try {
      if (root) await act(async () => { root.unmount(); });
    } finally {
      window.close();
      console.error = consoleError;
      delete globalThis.IS_REACT_ACT_ENVIRONMENT;
      delete globalThis.document;
      delete globalThis.window;
    }
  }
  assert.deepEqual(errors, [], 'hydration and updates emit no React errors');
}
