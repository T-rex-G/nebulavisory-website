// Zero-dependency preflight. Regenerate only after independently reviewing new inputs.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const read = (file) => readFileSync(file, 'utf8');
const json = (file) => JSON.parse(read(file));
const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const study = 'studies/gate-a/';
const mediaFile = 'scripts/visitor-media.json';
const fixed = [
  '_headers',
  'robots.txt',
  'mark.svg',
  'icon.svg',
  'licenses/geist-mono.txt',
  'licenses/instrument-sans.txt',
  'licenses/tailwind.txt',
];

export function listFiles(root) {
  assert(lstatSync(root).isDirectory(), 'Missing directory or unexpected link');
  function visit(prefix) {
    return readdirSync(root + '/' + prefix, { withFileTypes: true }).flatMap((entry) => {
      const name = prefix + entry.name;
      assert(/^[A-Za-z0-9._-]+$/.test(entry.name), 'Unexpected path characters');
      if (entry.isFile()) return [name];
      assert(entry.isDirectory(), 'Unexpected link or special file');
      const files = visit(name + '/');
      assert(files.length, 'Unexpected empty output directory');
      return files;
    });
  }
  return visit('').sort();
}

function checkInputs() {
  // These digests bind the retained SBOM and the immutable asset provenance
  // source to the reviewed checkpoint. They are review prompts, not signatures.
  assert(
    sha(study + 'baseline-tree.tsv') ===
      'beaa945d6b0ec4787142e6819a51605d878d6c5bbf5bc802696e7d5924a97ea8',
    'Review baseline inventory drift',
  );
  const baseline = new Map(
    read(study + 'baseline-tree.tsv')
      .trim()
      .split('\n')
      .slice(1)
      .map((line) => line.split('\t'))
      .map(([path, , , digest]) => [path, digest]),
  );
  for (const file of ['package-lock.json', '.nvmrc', ...fixed.map((x) => 'public/' + x)]) {
    assert(
      sha(file) === baseline.get(file),
      'Unexpected change to ' + file + '. Review provenance and update the guard deliberately.',
    );
  }
  assert(
    sha(study + 'baseline.cdx.json') ===
      '8726391702c7dea816a91db30882d79d27294295b4583506570b75eae866bf2f',
    'Review SBOM drift',
  );
  const pkg = json('package.json');
  const lock = json('package-lock.json').packages;
  assert(
    isDeepStrictEqual(pkg.devDependencies, lock[''].devDependencies) &&
      isDeepStrictEqual(pkg.engines, lock[''].engines) &&
      !pkg.dependencies &&
      !pkg.optionalDependencies &&
      !pkg.peerDependencies &&
      !pkg.workspaces &&
      !['preinstall', 'install', 'postinstall', 'prepare'].some((hook) =>
        Object.hasOwn(pkg.scripts, hook),
      ),
    'Review package manifest',
  );
  assert(
    isDeepStrictEqual(pkg.overrides, { svgo: { 'css-what': '8.1.0', 'css-select': '7.0.0' } }),
    'Review SVG override changes',
  );
  for (const [path, row] of Object.entries(lock)) {
    if (!path) continue;
    assert(row.license, 'Missing license declaration');
    if (row.inBundle) {
      assert(
        path.startsWith('node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/'),
        'Review bundled dependency',
      );
    } else {
      assert(
        /^https:\/\/registry\.npmjs\.org\/[@A-Za-z0-9._/-]+\.tgz$/.test(row.resolved) &&
          /^sha512-[a-zA-Z0-9+/]{86}==$/.test(row.integrity),
        'Unapproved source or integrity',
      );
    }
    assert(!row.hasInstallScript || path === 'node_modules/fsevents', 'Review install hooks');
  }
}

function checkSbom(file) {
  const actual = json(file);
  const reviewed = json(study + 'baseline.cdx.json');
  // npm omits the non-SPDX GSAP license. Match the original npm export,
  // retaining additional audited notice evidence only in the reviewed file.
  delete actual.serialNumber;
  delete actual.metadata.timestamp;
  // npm 11 takes this display name from the checkout directory. Keep purl and bom-ref pinned.
  actual.metadata.component.name = json('package.json').name;
  for (const component of reviewed.components) {
    component.properties = component.properties.filter((p) => !p.name.startsWith('nebulavisory:'));
    if (component.name === 'gsap') delete component.licenses;
  }
  assert(isDeepStrictEqual(actual, reviewed), 'Dependency inventory differs from reviewed SBOM');
  console.log('Compared the complete pre-build graph against the reviewed CycloneDX inventory.');
}

export function checkPublic(write = false) {
  checkInputs();
  const files = listFiles('public');
  const changed = {};
  for (const name of files) {
    if (fixed.includes(name)) continue;
    assert(
      name === 'share.jpg' || /^art\/[a-z0-9-]+\.webp$/.test(name),
      'Unexpected public resource',
    );
    const path = 'public/' + name;
    const data = readFileSync(path);
    if (name.endsWith('.webp')) {
      assert(
        data.readUInt32LE(4) + 8 === data.length &&
          data.toString('ascii', 0, 4) === 'RIFF' &&
          data.toString('ascii', 8, 12) === 'WEBP',
        'Invalid WebP resource',
      );
      for (let start = 12; start < data.length;) {
        const type = data.toString('ascii', start, start + 4);
        assert(
          ['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ICCP'].includes(type),
          'Review WebP metadata and animation',
        );
        const size = data.readUInt32LE(start + 4);
        start += 8 + size + (size % 2);
        assert(start <= data.length, 'Malformed WebP chunk');
      }
    } else assert(data[0] === 255 && data[1] === 216, 'Invalid sharing image');
    changed[name] = { bytes: data.length, sha256: sha(path) };
  }
  assert(files.includes('share.jpg'), 'Missing sharing image');
  if (write) writeFileSync(mediaFile, JSON.stringify(changed, null, 2) + '\n');
  assert(
    isDeepStrictEqual(changed, json(mediaFile)),
    'Asset drift. Review changes and run node scripts/inventory.mjs --write-assets only after clearing provenance.',
  );
  return files;
}

if (import.meta.main) {
  const [mode, file] = process.argv.slice(2);
  checkPublic(mode === '--write-assets');
  if (mode === '--sbom') checkSbom(file);
  console.log('Verified the lock, origin rules, policy files and public asset inventory.');
}
