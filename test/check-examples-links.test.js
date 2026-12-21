import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import test from 'node:test';
import {checkExamples} from '../scripts/check-examples.js';
import {exampleAssets} from '../scripts/examples.js';

for (const [parts, expected] of [
  [['examples'], /Expected regular examples directory/],
  [['examples', 'generated'], /Expected regular generated directory/],
]) {
  test(`example checker refuses a linked ${parts.at(-1)} directory even with matching bytes`, t => {
    const root = mkdtempSync(join(tmpdir(), 'tesserae-examples-'));
    t.after(() => rmSync(root, {recursive: true, force: true}));
    for (const [path, content] of exampleAssets()) {
      const file = join(root, path);
      mkdirSync(dirname(file), {recursive: true});
      writeFileSync(file, content);
    }
    assert.doesNotThrow(() => checkExamples(root));
    const path = join(root, ...parts);
    const original = join(root, 'saved-fixtures');
    renameSync(path, original);
    symlinkSync(original, path, 'junction');
    assert.throws(() => checkExamples(root), expected);
  });
}
