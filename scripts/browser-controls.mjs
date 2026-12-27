// A deliberately broken copy of the compiled preview must fail for each
// intended reason. Use an unused loopback port and never mutate the real dist.
import {
  mkdtempSync,
  cpSync,
  symlinkSync,
  readFileSync,
  writeFileSync,
  rmSync,
  readdirSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const dir = mkdtempSync(join(tmpdir(), 'review-mutations-'));
const read = (path) => readFileSync(join(dir, path), 'utf8');
const put = (path, data) => writeFileSync(join(dir, path), data);
try {
  for (const key of ['tests', 'dist', 'package.json', 'playwright.config.ts', 'tsconfig.json'])
    cpSync(key, join(dir, key), { recursive: true });
  symlinkSync(resolve('node_modules'), join(dir, 'node_modules'), 'dir');
  for (const key of ['tests/serve.mjs', 'playwright.config.ts']) {
    put(key, read(key).replaceAll('4326', '4359').replace('!process.env.CI', 'false'));
  }
  const pathFor = (prefix, ext) => {
    const list = readdirSync(join(dir, 'dist/_astro')).filter(
      (name) => name.startsWith(prefix) && name.endsWith(ext),
    );
    assert.equal(list.length, 1);
    return 'dist/_astro/' + list[0];
  };
  const css = pathFor('Shell.', '.css');
  const module = pathFor('index.', '.js');
  // Clear the pixels after each rendered frame while preserving its labels,
  // frame index, dimensions and visibility. Test the actual raster assertion.
  const blank = `
 ;{
   const probe = document.querySelector('.stage canvas');
   new MutationObserver(() => {
     const surface = probe.getContext('2d');
     if (surface) surface.clearRect(0,0,probe.width,probe.height);
     else {
       const gl = probe.getContext('webgl2');
       gl.clear(gl.COLOR_BUFFER_BIT);
     }
   }).observe(probe,{attributes:true,attributeFilter:['data-frame']});
 }
 `;
  const cases = [
    [
      'Palette',
      css,
      (s) =>
        s +
        'html:after{content:"";position:fixed;top:31px;left:61px;z-index:2147483647;width:4px;height:4px;background:rgb(12,44,209)}',
      'official identity',
      'First unexpected hue',
    ],
    [
      'Hidden diagram',
      css,
      (s) => s + '.frame canvas{opacity:0!important}',
      'story moves in both',
      '> 0.45',
    ],
    ['Blank diagram', module, (s) => s + blank, 'story moves in both', '> 220'],
    [
      'Unresponsive sphere',
      'dist/company/index.html',
      (s) => s.replace('class="boundary"', 'class="boundary" disabled'),
      'arrows rotate the closed',
      'toBe(true)',
    ],
    [
      'Late shift',
      module,
      (s) =>
        s +
        ';document.fonts.ready.then(()=>{document.querySelector(".hero-copy .join").style.transform="translateY(10px)"})',
      'phone Iris and primary action stay',
      '< 2',
    ],
    [
      'CSP denies external image',
      'dist/index.html',
      (s) => s.replace('</body>', '<img alt="" src="https://blocked.invalid/pixel"></body>'),
      'direct visits',
      'img-src',
    ],
  ];
  for (const [name, path, change, selector, marker] of cases) {
    const old = read(path);
    const altered = change(old);
    assert.notEqual(altered, old);
    put(path, altered);
    const result = spawnSync(
      process.execPath,
      [
        'node_modules/@playwright/test/cli.js',
        'test',
        '--workers=1',
        '--project=chromium',
        '--reporter=line',
        '--grep',
        selector,
      ],
      { cwd: dir, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } },
    );
    put(path, old);
    if (result.error) throw result.error;
    const output = result.stdout + result.stderr;
    assert.ok(
      result.status === 1 && output.includes(marker) && output.includes('1 failed'),
      name + ' unexpected result\n' + output.slice(-1800),
    );
    console.log('Detected', name);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
