// Verify measured browser bodies from scripts/matched.mjs, not a sum of dist.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const [meta, ...rows] = readFileSync(process.argv[2] || 'docs/horizon/visits.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map(JSON.parse);
assert.equal(meta.smoke, false);
assert.equal(meta.dirty, false);
const limits = {
  '/': [355, 580],
  '/technology/': [195, 295],
  '/research/': [185, 400],
  '/company/': [255, 295],
  '/trust/': [100, 100],
  '/contact/': [98, 98],
  '/early-access/': [94, 94],
  '/missing-test/': [94, 94],
};
const horizons = rows.filter((row) => row.build === 'Horizon');
assert.equal(horizons.length, 48);
for (const [route, pair] of Object.entries(limits)) {
  for (const [index, width] of [390, 1440].entries()) {
    const visits = horizons.filter((r) => r.route === route && r.width === width);
    const label = route + ' at ' + width;
    assert.deepEqual(visits.map((v) => v.run), [1, 2, 3], label);
    for (const visit of visits) {
      const size = visit.bodyBytes / 1024;
      assert(size > 0 && size <= pair[index], label + ' ' + size + ' KiB');
      assert(visit.cls <= 0.1, label + ' opening shift');
      if (route === '/') {
        assert.deepEqual(
          visit.visuals.filter(([name]) => name.endsWith('.webp')).map(([name]) => name),
          [index ? '/art/iris.webp' : '/art/iris-small.webp'],
        );
        assert(visit.deferredBytes <= [355, 1000][index] * 1024, label + ' journey');
      }
      if (visit.away) {
        assert.equal(visit.away.calls, 0, label + ' offscreen');
        assert.equal(visit.settled.calls, 0, label + ' idle');
      }
    }
  }
}
console.log('Matched opening, journey, layout and idle budgets passed for 48 candidate visits.');
