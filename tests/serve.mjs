// Serve only the files built by Astro. Match pretty routes, including unknown nested paths.
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';

const entries = readFileSync('dist/_headers', 'utf8').trim().split('\n').slice(1);
const headers = Object.fromEntries(entries.map((line) => line.trim().split(/: (.*)/)));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
};
createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD')
    return res.writeHead(405, { ...headers, Allow: 'GET, HEAD' }).end();
  const files = new Set(readdirSync('dist', { recursive: true }));
  const path = req.url.split('?')[0].slice(1);
  if (path && !path.endsWith('/') && files.has(path + '/index.html'))
    return res.writeHead(308, { ...headers, location: '/' + path + '/' }).end();
  const file = !path || path.endsWith('/') ? path + 'index.html' : path;
  const found = files.has(file) && Object.hasOwn(types, extname(file)) && file !== '404.html';
  const key = found ? file : '404.html';
  res
    .writeHead(found ? 200 : 404, { ...headers, 'content-type': types[extname(key)] })
    .end(readFileSync('dist/' + key));
}).listen(4326, '127.0.0.1');
