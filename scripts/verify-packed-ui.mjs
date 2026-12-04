import {execFileSync} from 'node:child_process';
import {copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const work = mkdtempSync(join(realpathSync(tmpdir()), 'tesserae-packed-'));
const modules = join(work, 'node_modules');
const installed = join(modules, 'tesserae');

function run(command, args) {
  execFileSync(command, args, {cwd: work, stdio: 'inherit'});
}

try {
  const [{filename}] = JSON.parse(execFileSync('npm', [
    'pack', '--ignore-scripts', '--offline', '--json', '--loglevel=error', '--cache', join(work, 'npm-cache'), root,
  ], {cwd: work, encoding: 'utf8'}));
  mkdirSync(installed, {recursive: true});
  run('tar', ['-xzf', filename, '--strip-components=1', '-C', installed]);

  for (const name of ['@types', 'react', 'react-dom', 'solid-js', 'jsdom', 'typescript']) {
    symlinkSync(realpathSync(join(root, 'node_modules', name)), join(modules, name), 'junction');
  }
  copyFileSync(new URL('./fixtures/packed-ui-consumer.mts', import.meta.url), join(work, 'consumer.mts'));
  copyFileSync(new URL('./fixtures/packed-ui-runtime.mjs', import.meta.url), join(work, 'runtime.mjs'));
  const compiler = join(modules, 'typescript/bin/tsc');
  const compilerOptions = ['--target', 'ES2022', '--strict', '--exactOptionalPropertyTypes',
    '--noUncheckedIndexedAccess', '--noUncheckedSideEffectImports', '--verbatimModuleSyntax', 'consumer.mts'];
  run(process.execPath, [compiler, '--module', 'NodeNext', ...compilerOptions]);
  run(process.execPath, [compiler, '--module', 'ESNext', '--moduleResolution', 'Bundler',
    '--customConditions', 'browser', '--noEmit', ...compilerOptions]);

  run(process.execPath, ['runtime.mjs']);
  run(process.execPath, ['--conditions=browser', 'runtime.mjs', '--browser']);
  console.log('Packed React and Solid app UI, Solid DOM smoke test, stylesheet, and consumer types passed');
} finally {
  rmSync(work, {recursive: true, force: true});
}
