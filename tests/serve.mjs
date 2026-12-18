// Loopback only. Apply this preview's single wildcard _headers rule during local checks.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
const entries = readFileSync('dist/_headers', 'utf8').trim().split('\n').slice(1);
const headers = Object.fromEntries(entries.map((line) => line.trim().split(/: (.*)/)));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
};
createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = path === '/' ? '/index.html' : path;
  try {
    const data = readFileSync('dist' + file);
    res
      .writeHead(200, { ...headers, 'content-type': types[extname(file)] || 'text/plain' })
      .end(data);
  } catch {
    res.writeHead(404, headers).end();
  }
}).listen(4326, '127.0.0.1');
