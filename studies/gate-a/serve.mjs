// Local comparison only. Run from the project root after npm run build.
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import { render } from './studies.mjs';
const files = new Set(readdirSync('dist', { recursive: true }));
const headers = Object.fromEntries(
  readFileSync('dist/_headers', 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((s) => s.trim().split(/: (.*)/)),
);
const kinds = {
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
};
const assets = new Set(
  'orb.webp orb.css orb.mjs current.css proof.css horizon.css house.css action.mjs field.mjs field.webp tide.webp tide-turn.webp tide-narrow.webp'.split(
    ' ',
  ),
);
const font = (id) =>
  files
    .values()
    .find((f) => f.startsWith('_astro/' + id + '-latin-wght-normal.') && f.endsWith('.woff2'));
const fonts = new Map([
  ['sans.woff2', font('instrument-sans')],
  ['mono.woff2', font('geist-mono')],
]);
createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, headers).end();
  let key = req.url.split('?')[0].slice(1);
  if (!key) key = 'gate';
  const send = (kind, data) =>
    res.writeHead(200, { ...headers, 'Content-Type': kinds[kind] }).end(data);
  if (['gate', 'horizon', 'proof', 'current'].includes(key)) return send('.html', render(key));
  if (assets.has(key))
    return send(extname(key), readFileSync(new URL('./' + key, import.meta.url)));
  if (fonts.has(key)) key = fonts.get(key);
  if (key.endsWith('/')) key += 'index.html';
  if (files.has(key) && Object.hasOwn(kinds, extname(key)))
    return send(extname(key), readFileSync('dist/' + key));
  res.writeHead(404, headers).end();
}).listen(4387, '127.0.0.1', () => console.log('Local comparison at http://127.0.0.1:4387/gate'));
