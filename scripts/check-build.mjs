// Unconditional preview invariant. No environment variable can opt this bundle into registration.
import { readdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const root = 'dist/';
const files = readdirSync(root, { recursive: true });
const read = (file) => readFileSync(root + file, 'utf8');
const pages = [
  'index.html',
  '404.html',
  ...['company', 'research', 'trust', 'technology', 'contact', 'early-access'].map(
    (path) => path + '/index.html',
  ),
];
assert.deepEqual(files.filter((p) => p.endsWith('.html')).sort(), pages.sort());
for (const file of files.filter((p) => /\.(html|m?js|css|json|map)$/i.test(p))) {
  const source = read(file);
  assert.doesNotMatch(
    source,
    /@example\.test|Draft sentinel|Template sentinel|waitlist|subscription confirmed|simulate confirmation|\bcheckout\b|<form\b|<input\b|<select\b|\bmailto:[^"']+\?/i,
    file,
  );
  if (file.endsWith('.html')) {
    assert.match(source, /name="robots" content="noindex,nofollow"/, file);
    assert.doesNotMatch(source, /rel="canonical"|<script[^>]*src="https?:/i, file);
  }
}
assert.match(read('robots.txt'), /Disallow: \//);
assert.match(read('_headers'), /X-Robots-Tag: noindex, nofollow/);
console.log('Checked preview isolation on all ' + pages.length + ' pages and built client assets.');
const release = JSON.parse(readFileSync('review/launch.json', 'utf8'));
assert.equal(release.enabled, false);
assert.equal(release.indexing.enabled, false);
assert.equal(release.registrationEnabled, false);
assert.equal(release.securityTxtEnabled, false);
assert.deepEqual(release.indexing.approvedPaths, []);
assert.ok(!files.some(f => /(^|\/)(security\.txt|sitemap[^/]*\.xml|launch\.json)$/.test(f)));
