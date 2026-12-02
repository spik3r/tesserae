import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

export function documentFor(html) {
  return new JSDOM(html).window.document;
}

export function semanticTree(element) {
  const attributes = [...element.attributes]
    .filter(({name}) => name !== 'data-hk')
    .map(({name, value}) => [name, name === 'class' ? value.trim() : value])
    .sort(([left], [right]) => left < right ? -1 : Number(left > right));
  const children = [];
  for (const child of element.childNodes) {
    if (child.nodeType === 1) {
      children.push(semanticTree(child));
    } else if (child.nodeType === 3 && !(element.classList.contains('ts-grid') && !child.data.trim())) {
      if (typeof children.at(-1) === 'string') children[children.length - 1] += child.data;
      else children.push(child.data);
    }
  }
  return [element.localName, attributes, children];
}

export function assertStaticParity(markup, staticMarkup, label) {
  const main = documentFor(markup).querySelector('main');
  const staticMain = documentFor(staticMarkup).querySelector('main');
  for (const name of ['lang', 'dir', 'data-theme', 'data-mode', 'data-density']) {
    assert.equal(main.getAttribute(name), staticMain.ownerDocument.documentElement.getAttribute(name));
    main.removeAttribute(name);
  }
  assert.deepEqual(semanticTree(main), semanticTree(staticMain), `HTML parity for ${label}`);
}

export function runClientProof(script, payload) {
  const result = spawnSync(process.execPath, ['--conditions=browser', fileURLToPath(script), '--client'], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr || result.stdout);
  console.log(result.stdout.trim());
}

export function clientDocument({html, bootstrap}) {
  const {window} = new JSDOM(`<!doctype html>${bootstrap}<div id="root">${html}</div><div id="client"></div>`, {
    runScripts: 'outside-only',
  });
  window.eval(window.document.querySelector('script').textContent);
  Object.assign(globalThis, {
    window,
    document: window.document,
    Node: window.Node,
    Element: window.Element,
    HTMLElement: window.HTMLElement,
    _$HY: window._$HY,
  });
  return window;
}
