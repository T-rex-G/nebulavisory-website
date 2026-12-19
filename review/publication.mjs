// Compile a throwaway copy. The visitor project never gains even a temporary fixture route.
import { mkdtempSync, cpSync, rmSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { publication, eligible } from '../src/publication.ts';
const entry = {
  status: 'published',
  approved: true,
  issued: '2025-01-01',
  kind: 'Report',
  title: 'Template sentinel',
  abstract: 'Local fixture',
  authors: ['Fixture'],
  sources: [{ label: 'Example', href: 'https://example.test/' }],
  topics: ['defense'],
  figures: [],
  sections: [{ heading: 'Example', paragraphs: ['Example text'] }],
};
const draft = { ...entry, status: 'draft', approved: false, title: 'Draft sentinel' };
assert.ok(eligible(publication.parse(entry)));
assert.ok(!eligible(publication.parse(draft)));
assert.ok(!eligible({ ...entry, issued: '2099-01-01' }));
for (const bad of [
  { approved: false },
  { issued: undefined },
  { topics: ['invalid'] },
  { revised: '2024-01-01' },
  { sources: [] },
  { authors: [] },
  { figures: [{ src: 'https://example.test' }] },
]) {
  assert.ok(!publication.safeParse({ ...entry, ...bad }).success);
}
const dir = mkdtempSync(join(tmpdir(), 'editorial-'));
try {
  for (const path of ['src', 'public', 'astro.config.mjs', 'package.json', 'tsconfig.json'])
    cpSync(path, join(dir, path), { recursive: true });
  symlinkSync(resolve('node_modules'), join(dir, 'node_modules'), 'dir');
  writeFileSync(
    join(dir, 'src/content/publications.json'),
    JSON.stringify({ draft, approved: entry }),
  );
  writeFileSync(
    join(dir, 'src/pages/proof.astro'),
    `---
import Report from '../layouts/Report.astro';
import {getCollection} from 'astro:content';
import {eligible} from '../publication';
const all = await getCollection('publications');
if(all.length!==2) throw new Error('Missing fixtures');
const ready = all.filter(row=>eligible(row.data));
---
{ready.map(row=><Report item={row.data}/>)}`,
  );
  execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], {
    cwd: dir,
    stdio: 'inherit',
  });
  const html = readFileSync(join(dir, 'dist/proof/index.html'), 'utf8');
  assert.match(html, /Template sentinel/);
  assert.doesNotMatch(html, /Draft sentinel/);
  console.log('Checked schema, draft exclusion and report rendering.');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
