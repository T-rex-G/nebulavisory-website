// Test the actual chain used by Astro, even if npm nests the packages.
// A clean advisory scan alone missed an incompatible default adapter.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const root = createRequire(import.meta.url);
const astro = createRequire(root.resolve('astro'));
const svgo = createRequire(astro.resolve('svgo'));
const selectors = createRequire(svgo.resolve('css-select'));
const { optimize } = astro('svgo');
const { selectAll } = svgo('css-select');
const { Element } = selectors('domhandler');

const path = new Element('path', { id: 'mark' });
const group = new Element('g', {}, [path]);
path.parent = group;
assert.deepEqual(selectAll('g > path#mark', [group]), [path]);

// SVGO supplies its own adapter. Each selector must style exactly one shape.
for (const [selector, tag] of [
  ['.tested', 'path'],
  ['#mark', 'path'],
  ['path[data-part="edge"]', 'path'],
  ['g > path', 'path'],
  ['g path', 'path'],
  ['path:first-child', 'path'],
  ['path:nth-child(1)', 'path'],
  ['path + rect', 'rect'],
  ['rect:not(.tested)', 'rect'],
]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">
    <style>${selector}{fill:#ff5427}</style>
    <g><path class="tested" data-part="edge" id="mark" d="M0 0h10"/><rect width="5" height="5"/></g>
  </svg>`;
  const { data } = optimize(svg, { plugins: ['inlineStyles'] });
  const styled = [...data.matchAll(/<(path|rect)\b[^>]*style="fill:#ff5427"/g)];
  assert.deepEqual(
    styled.map((match) => match[1]),
    [tag],
    selector,
  );
}
console.log('Checked the selector adapter and SVG style inlining.');
