import { readFileSync, writeFileSync } from 'node:fs';
import postcss from 'postcss';

const scope = ':where(.ts-page, .ts-scope)';
const pageHeading = ':is(h1,:where(.ts-page-heading))';
const cardHeading = ':is(h2:not(:where(.ts-page-heading)),:where(.ts-card-heading))';
const itemHeading = ':is(h3,:where(.ts-item-heading))';
const headingSelectors = new Map([
  ['h1', pageHeading],
  ['.ts-report h1', `.ts-report ${pageHeading}`],
  ['.ts-report h2', `.ts-report ${cardHeading}`],
  ['.ts-recommendations h3', `.ts-recommendations ${itemHeading}`],
]);
const alternateMetricHeading = `${scope} .ts-metric > :is(h1,h3,h4,h5,h6):not(:where(.ts-card-heading))`;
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
    if (selector === 'h2') return [`${scope} ${cardHeading}`, alternateMetricHeading];
    const headingSelector = headingSelectors.get(selector) ?? selector;
    if (headingSelector === '*') return [scope, `${scope} *`];
    if (/^\.ts-(?:page|report)(?:\s|$)/u.test(headingSelector)) return scope + headingSelector;
    return `${scope} ${headingSelector}`;
  });
});
// Supply the native default margins for shifted headings before print rules apply.
components.prepend(
  postcss.rule({selector: `${scope} :where(.ts-page-heading)`})
    .append({prop: 'margin-block', value: '.67em'}),
  postcss.rule({selector: `${scope} :where(.ts-card-heading)`})
    .append({prop: 'margin-block-end', value: '.83em'}),
);
// Match the default h2 end margin when the host chooses a different heading rank.
components.append(postcss.rule({selector: alternateMetricHeading})
  .append({prop: 'margin-block-end', value: '.83em'}));

const ui = readFileSync(new URL('common/ui.css', root), 'utf8').trimEnd();
const css = `/* Generated from themes/tokens.css, html/components.css and common/ui.css. */\n${tokens.toString().trimEnd()}\n\n${components.toString().trimEnd()}\n\n${ui}\n`;
const output = new URL('common/framework.css', root);
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== css) throw new Error('Framework stylesheet is stale; run npm run build:framework-styles');
} else {
  writeFileSync(output, css);
}
