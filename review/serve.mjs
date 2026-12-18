// Internal fixture only. Keep this allowlist independent of both Astro and dist.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const read = (path) => readFileSync(new URL(path, import.meta.url));
const policy = read('../public/_headers').toString().trim().split('\n').slice(1);
const headers = Object.fromEntries(policy.map((line) => line.trim().split(/: (.*)/)));
const files = new Map([
  ['/', ['text/html; charset=utf-8', read('index.html')]],
  ['/fixture.css', ['text/css', read('fixture.css')]],
  [
    '/waitlist.js',
    ['text/javascript; charset=utf-8', stripTypeScriptTypes(read('waitlist.ts').toString())],
  ],
  [
    '/instrument.woff2',
    [
      'font/woff2',
      read(
        '../node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
      ),
    ],
  ],
]);
export function fixtures(port) {
  return createServer((req, res) => {
    const file = req.method === 'GET' && files.get(req.url);
    if (!file) return res.writeHead(404, headers).end();
    res
      .writeHead(200, { ...headers, 'Content-Type': file[0], 'Cache-Control': 'no-store' })
      .end(file[1]);
  }).listen(port, '127.0.0.1');
}
if (import.meta.main)
  fixtures(4337).on('listening', () => console.log('Internal review at http://127.0.0.1:4337/'));
