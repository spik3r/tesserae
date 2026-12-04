import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transformSync } from '@babel/core';
import solid from 'babel-preset-solid';

const args = process.argv.slice(2);
if (args.length !== 0 && (args.length !== 1 || args[0] !== '--check')) {
  throw new TypeError('Usage: node solid/build.mjs [--check]');
}

const entries = [
  ['index.jsx', 'client.js', 'server.js'],
  ...['charts', 'collection', 'controls', 'data', 'layout', 'overlays'].map(name =>
    [`ui-${name}.jsx`, `ui-${name}.client.js`, `ui-${name}.server.js`]),
];
for (const [input, client, server] of entries) {
  const source = new URL(input, import.meta.url);
  const jsx = readFileSync(source, 'utf8');
  for (const [name, generate] of [[client, 'dom'], [server, 'ssr']]) {
    const target = new URL(name, import.meta.url);
    const {code} = transformSync(jsx, {
      filename: fileURLToPath(source),
      babelrc: false,
      configFile: false,
      presets: [[solid, {generate, hydratable: true}]],
    });
    const output = `// Generated from solid/${input} by node solid/build.mjs.\n${code}\n`;
    if (args[0] === '--check') {
      if (readFileSync(target, 'utf8') !== output) {
        console.error(`solid/${name} is stale. Run node solid/build.mjs.`);
        process.exitCode = 1;
      }
    } else {
      writeFileSync(target, output);
    }
  }
}
