import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transformSync } from '@babel/core';
import solid from 'babel-preset-solid';

const args = process.argv.slice(2);
if (args.length !== 0 && (args.length !== 1 || args[0] !== '--check')) {
  throw new TypeError('Usage: node solid/build.mjs [--check]');
}

const source = new URL('./index.jsx', import.meta.url);
const jsx = readFileSync(source, 'utf8');
const targets = [['client.js', 'dom'], ['server.js', 'ssr']];
for (const [name, generate] of targets) {
  const target = new URL(name, import.meta.url);
  const {code} = transformSync(jsx, {
    filename: fileURLToPath(source),
    babelrc: false,
    configFile: false,
    presets: [[solid, {generate, hydratable: true}]],
  });
  const output = `// Generated from solid/index.jsx by node solid/build.mjs.\n${code}\n`;
  if (args[0] === '--check') {
    if (readFileSync(target, 'utf8') !== output) {
      console.error(`solid/${name} is stale. Run node solid/build.mjs.`);
      process.exitCode = 1;
    }
  } else {
    writeFileSync(target, output);
  }
}
