// Controlled text edits only in a private throwaway copy. Never serve these files.
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { checkBuild } from './check-build.mjs';

const dir = mkdtempSync(join(tmpdir(), 'candidate-controls-'));
try {
  cpSync('dist', dir, { recursive: true });
  const verified = checkBuild(dir);
  const cases = [
    ['index.html', '<form></form>', /Forbidden preview/],
    ['404.html', 'Template sentinel', /Forbidden preview/],
    ['technology/index.html', 'sentinel@example.test', /Forbidden preview/],
    ['research/index.html', '<script>/* inert marker */</script>', /unexpected script/],
    ['index.html', '<div onclick=""></div>', /Forbidden markup/],
    ['index.html', '<img src="https://media.invalid/no-request">', /Unapproved origin/],
    ['index.html', '<a href="/not-a-route/">Example</a>', /Missing local target/],
    ['index.html', '<a href="#absent-test-anchor">Example</a>', /Missing local fragment/],
    ['index.html', '<a href="mailto:unlisted@invalid">Example</a>', /Invalid link/],
    ['_headers', '\n/*\n  X-Preview-Change: true\n', /Altered or missing/],
    ['robots.txt', '\nAllow: /\n', /Altered or missing/],
    ['licenses/tailwind.txt', 'Changed', /Altered or missing/],
    ['index.html', '<img src="data:,sentinel">', /Invalid link/],
    ['index.html', '<meta name="robots" content="index,follow">', /Unexpected crawler/],
    ['index.html', '<link rel="canonical" href="/">', /Premature canonical/],
    [
      'index.html',
      '<link rel="stylesheet" href="/_astro/absent.Abcd1234.css">',
      /Missing local target/,
    ],
    ['index.html', '<!-- ' + 'AK' + 'IA' + '0'.repeat(16) + ' -->', /Possible credential/],
    ['debug.txt', 'test', /Unexpected file/],
    ['_astro/inert.ABC123xy.js.map', '{}', /Unexpected file/],
    ['_astro/extra.Abc12345.js', '/* harmless */', /Unreferenced asset/],
    ['security.txt', 'inert', /Unexpected file/],
    ['sitemap.xml', 'inert', /Unexpected file/],
    ['fixture.html', 'inert', /Unexpected file/],
  ];
  for (const [name, marker, expected] of cases) {
    const path = join(dir, name);
    let before;
    try {
      before = readFileSync(path);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    writeFileSync(path, (before?.toString('utf8') ?? '') + marker);
    assert.throws(() => checkBuild(dir), expected);
    if (before) writeFileSync(path, before);
    else rmSync(path);
  }
  const link = join(dir, 'linked.txt');
  symlinkSync('robots.txt', link);
  assert.throws(() => checkBuild(dir), /Unexpected link/);
  rmSync(link);
  assert.equal(checkBuild(dir), verified);
  console.log(
    'Rejected ' + (cases.length + 1) + ' isolated mutations and verified clean recovery.',
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
