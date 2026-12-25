// Only static build output on ephemeral loopback ports. Each visit gets a fresh context.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { extname, resolve, join, basename, dirname } from 'node:path';
import { once } from 'node:events';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.avif': 'image/avif',
};

function serve(dir) {
  const headers = Object.fromEntries(
    readFileSync(join(dir, '_headers'), 'utf8')
      .trim()
      .split('\n')
      .slice(1)
      .map((line) => line.trim().split(/: (.*)/)),
  );
  return createServer((req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path.endsWith('/') ? path + 'index.html' : path;
    try {
      const bytes = readFileSync(join(dir, file));
      res
        .writeHead(200, { ...headers, 'content-type': types[extname(file)] || 'text/plain' })
        .end(bytes);
    } catch {
      res
        .writeHead(404, { ...headers, 'content-type': 'text/html' })
        .end(readFileSync(join(dir, '404.html')));
    }
  }).listen(0, '127.0.0.1');
}

// Alternate build order on successive runs so one version doesn't always go first.
export async function compare(rounds, visit) {
  const dirs = process.argv
    .slice(2)
    .filter((arg) => !arg.startsWith('--'))
    .map((dir) => resolve(dir));
  if (!dirs.length) dirs.push(resolve('dist'));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (let run = 1; run <= rounds; run++) {
      for (const [width, height, dpr] of [
        [390, 844, 2],
        [1440, 900, 1],
      ]) {
        for (const dir of dirs) {
          const server = serve(dir);
          try {
            await once(server, 'listening');
            const origin = 'http://127.0.0.1:' + server.address().port;
            const profile = {
              build: basename(dirname(dir)),
              run,
              width,
              height,
              dpr,
              chromium: browser.version(),
            };
            const open = () =>
              browser.newPage({
                viewport: { width, height },
                deviceScaleFactor: dpr,
                isMobile: dpr === 2,
                reducedMotion: 'no-preference',
              });
            await visit({ dir, origin, open, profile });
          } finally {
            server.close();
          }
        }
      }
      dirs.reverse();
    }
  } finally {
    await browser.close();
  }
}
