import { readFileSync, writeFileSync } from 'node:fs';
import postcss from 'postcss';

const scope = ':where(.ts-page, .ts-scope)';
const alternateMetricHeading = `${scope} .ts-metric > :is(h1,h3,h4,h5,h6)`;
const root = new URL('../', import.meta.url);
function parse(path) {
  return postcss.parse(readFileSync(new URL(path, root), 'utf8'), {from: path});
}

const tokens = parse('themes/tokens.css');
tokens.walkRules(rule => {
  rule.selectors = rule.selectors.map(selector => selector === ':root' ? scope : scope + selector);
});

const components = parse('html/components.css');
components.walkAtRules('page', rule => rule.remove());
components.walkRules(rule => {
  if (rule.selector === 'body') {
    rule.selector = scope;
    rule.walkDecls('margin', declaration => declaration.remove());
    return;
  }
  rule.selectors = rule.selectors.flatMap(selector => {
    if (selector === 'h2') return [`${scope} h2`, alternateMetricHeading];
    if (selector === '*') return [scope, `${scope} *`];
    if (/^\.ts-(?:page|report)(?:\s|$)/u.test(selector)) return scope + selector;
    return `${scope} ${selector}`;
  });
});
// Match the default h2 end margin when the host chooses a different heading rank.
components.append(postcss.rule({selector: alternateMetricHeading})
  .append({prop: 'margin-block-end', value: '.83em'}));

const css = `/* Generated from themes/tokens.css and html/components.css. */\n${tokens.toString().trimEnd()}\n\n${components.toString().trimEnd()}\n`;
const output = new URL('common/framework.css', root);
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== css) throw new Error('Framework stylesheet is stale; run npm run build:framework-styles');
} else {
  writeFileSync(output, css);
}
