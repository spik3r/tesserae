import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clientDocument} from '../solid/verify-helpers.mjs';

export function detailFixture(node, {DetailGrid, Input}, title = () => 'Operations') {
  const content = node(Input, {id: 'notes', label: 'Notes', defaultValue: 'Draft'});
  return node(DetailGrid, {
    headingLevel: 3,
    get sections() {
      return [{id: 'ops', title: title(), content}, {id: 'facts', title: 'Facts', content: 'Ready'}];
    },
  });
}

if (process.argv.includes('--client')) {
  const window = clientDocument(JSON.parse(readFileSync(0, 'utf8')));
  const {document} = window;
  const {createComponent, createSignal} = await import('solid-js');
  const {hydrate} = await import('solid-js/web');
  const solid = await import('tesserae/solid/ui');
  const root = document.getElementById('root');
  const input = root.querySelector('#notes');
  const section = input.closest('section');
  const [title, setTitle] = createSignal('Operations');
  const dispose = hydrate(() => detailFixture(createComponent, solid, title), root);
  try {
    assert.ok(root.querySelector('#notes') === input);
    input.focus();
    input.value = 'Working note';
    input.setSelectionRange(3, 3);
    setTitle('Updated operations');
    assert.ok(root.querySelector('#notes') === input);
    assert.ok(input.closest('section') === section, 'same-ID metadata refresh retains the section node');
    assert.ok(document.activeElement === input);
    assert.equal(input.selectionStart, 3);
    assert.equal(input.selectionEnd, 3);
    assert.equal(input.value, 'Working note');
    assert.deepEqual([...root.querySelectorAll('h3')].map(heading => heading.textContent), ['Updated operations', 'Facts']);
  } finally {
    dispose();
    window.close();
  }
  console.log('Solid DetailGrid keeps hydrated section and input focus across metadata refresh');
}
