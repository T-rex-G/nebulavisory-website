// Create an independent, local-only review copy from the single built page.
// Keep this separate from the deployable files and the HTTP headers.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { extname } from 'node:path';

const read = (path) => readFileSync('dist' + path);
const types = {
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
};
function data(path) {
  const type = types[extname(path)];
  if (!type) throw new Error('Unexpected local asset ' + path);
  return 'data:' + type + ';base64,' + read(path).toString('base64');
}
function hash(text) {
  return "'sha256-" + createHash('sha256').update(text).digest('base64') + "'";
}
// Keep generated review files clean without changing executable JavaScript or CSS.
// Hash the normalized text so the restrictive CSP continues to match exactly.
const normalize = (text) => text.replace(/[ \t]+$/gm, '').replace(/^ +\t/gm, '\t');
const hashes = [];
let styleHash;
let html = read('/index.html')
  .toString()
  .replace('<html lang="en">', '<html lang="en" data-offline>')
  .replace(/<meta property="og:image.*?>/g, '')
  .replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, path) => {
    const js = normalize(read(path).toString());
    hashes.push(hash(js));
    return '<script type="module">' + js + '</script>';
  })
  .replace(/<link rel="stylesheet" href="([^"]+)">/, (_, path) => {
    const css = normalize(
      read(path)
        .toString()
        .replace(/url\((\/[^)]*)\)/g, (_, url) => 'url(' + data(url) + ')'),
    );
    styleHash = hash(css);
    return '<style>' + css + '</style>';
  })
  .replace(/(src|href|srcset)="(\/[^"]+)"/g, (_, attr, url) => attr + '="' + data(url) + '"');
if (!styleHash || !hashes.length) throw new Error('Check the Astro output before packaging.');
const csp =
  "default-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; img-src data:; font-src data:; style-src " +
  styleHash +
  '; script-src ' +
  hashes.join(' ');
html = html.replace(
  '<head>',
  '<head><meta http-equiv="Content-Security-Policy" content="' + csp + '">',
);
const licenses = ['instrument-sans', 'geist-mono', 'tailwind', 'three', 'lenis']
  .map((name) => read('/licenses/' + name + '.txt').toString())
  .join('\n');
writeFileSync(
  'Nebulavisory.html',
  html.replace(
    '</body>',
    '<template id="font-licenses">' +
      licenses.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</template></body>',
  ),
);
