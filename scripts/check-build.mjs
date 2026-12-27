// Preview-only invariant. This checker reads compiled bytes, never executes scripts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { createHash } from 'node:crypto';
import { checkPublic, listFiles } from './inventory.mjs';

const read = (path) => readFileSync(path, 'utf8');
const routes = [
  'index.html',
  '404.html',
  ...['company', 'research', 'trust', 'technology', 'contact', 'early-access'].map(
    (name) => name + '/index.html',
  ),
];
const contacts = ['mailto:contact@nebulavisory.com', 'mailto:security@nebulavisory.com'];
const generated = /^_astro\/[\w.-]+\.[\w-]{8}\.(?:css|js|woff2)$/;
const fixture =
  /@example\.test|Draft sentinel|Template sentinel|waitlist|subscription confirmed|simulate confirmation|\bcheckout\b|<form\b|<input\b|<select\b|\bmailto:[^"']+\?/i;
const markup =
  /<(?:style|textarea|iframe|embed|object|base|video|audio|track|foreignObject)\b|\s(?:style|on[a-z]+|action|formaction|srcdoc|ping|poster|contenteditable|http-equiv)\s*=/i;
const remote =
  /(?:https?:)?\/\/(?!www\.w3\.org\/(?:1999\/xhtml|2000\/svg)\b|gsap\.com(?:\/standard-license)?(?=[\s"'`]|$)|tailwindcss\.com(?=[\s"'`]|$)|nebulavisory\.com\/share\.jpg")[-.\w]+(?::\d+)?\.[a-z]{2,}/i;
const risky =
  /\b(?:eval|fetch|sendBeacon|WebSocket|EventSource|XMLHttpRequest|Function|insertAdjacentHTML|importScripts|document\.write)\s*\(|\b(?:innerHTML|outerHTML|localStorage|sessionStorage|indexedDB|document\.cookie|registerProtocolHandler|serviceWorker)\b/;
const sensitive =
  /-----BEGIN [\w ]*PRIVATE KEY|gh[pousr]_[a-z\d]{35,}|github_pat_[a-z\d_]{50,}|(?:sk_live_|AKIA)[A-Z\d]{16,}|_authToken\s*=/i;

function verifyPolicy() {
  const config = JSON.parse(read('review/launch.json'));
  assert(
    [
      config.enabled,
      config.registrationEnabled,
      config.securityTxtEnabled,
      config.indexing.enabled,
    ].every((v) => v === false),
    'Review gate changed',
  );
  assert(
    Array.isArray(config.indexing.approvedPaths) && config.indexing.approvedPaths.length === 0,
    'Indexing must stay off',
  );
  // Screen the site's own code separately from the minified output. Markdown
  // remains trusted build input, requiring independent editorial review.
  for (const path of listFiles('src').filter((path) => /\.(?:astro|ts|js|md|json)$/.test(path))) {
    const text = read('src/' + path);
    assert(
      !risky.test(text) && !sensitive.test(text) && !/\bset:html\b/.test(text),
      'Review source sinks in ' + path,
    );
  }
}

function notices(outputs, assets, readOutput) {
  for (const font of ['instrument-sans', 'geist-mono']) {
    const pkg = 'node_modules/@fontsource-variable/' + font + '/';
    assert(
      read(pkg + 'LICENSE') === readOutput('licenses/' + font + '.txt'),
      'Font notice mismatch',
    );
    const matches = outputs.filter(
      (path) =>
        path.startsWith('_astro/' + font + '-latin-wght-normal.') && path.endsWith('.woff2'),
    );
    assert(matches.length === 1, 'Missing or duplicated font');
    assert(
      readFileSync(pkg + 'files/' + font + '-latin-wght-normal.woff2').equals(assets(matches[0])),
      'Unexpected font bytes',
    );
  }
  assert(outputs.filter((f) => f.endsWith('.woff2')).length === 2, 'Unexpected font family');
  assert(
    readOutput('licenses/tailwind.txt') === read('node_modules/tailwindcss/LICENSE'),
    'CSS notice mismatch',
  );
  const js = outputs.filter((file) => file.endsWith('.js')).map(readOutput);
  for (const file of ['gsap-core.js', 'CSSPlugin.js']) {
    const banner = read('node_modules/gsap/' + file).match(/\/\*![\s\S]*?\*\//)?.[0];
    assert(banner && js.some((text) => text.includes(banner)), 'Missing GSAP notice');
  }
}

export function checkBuild(root = 'dist') {
  verifyPolicy();
  const allowed = new Set(checkPublic());
  const list = listFiles(root);
  const files = new Set(list);
  const bytes = (path) => readFileSync(root + '/' + path);
  const text = (path) => bytes(path).toString('utf8');
  for (const name of allowed)
    assert(
      files.has(name) && bytes(name).equals(readFileSync('public/' + name)),
      'Altered or missing public file: ' + name,
    );
  for (const name of list)
    assert(
      allowed.has(name) || routes.includes(name) || generated.test(name),
      'Unexpected file in visitor output',
    );
  for (const route of routes) assert(files.has(route), 'Missing route ' + route);
  notices(list, bytes, text);
  const seen = new Set([
    '_headers',
    'robots.txt',
    ...list.filter((p) => p.startsWith('licenses/')),
  ]);
  const queue = new Set(routes);
  function link(url, from) {
    if (contacts.includes(url) && from.endsWith('.html')) return;
    assert(
      /^(?:\/(?!\/)|#|\.\/)[a-zA-Z0-9_/.-]*(?:#[\w:-]+)?$/.test(url) && !url.includes('..'),
      'Invalid link or resource in ' + from,
    );
    const [raw, anchor] = url.split('#');
    let target = !raw
      ? from
      : raw.startsWith('./')
        ? posix.join(posix.dirname(from), raw)
        : raw.slice(1);
    if (!target || target.endsWith('/')) target += 'index.html';
    assert(files.has(target), 'Missing local target in ' + from);
    if (anchor) {
      assert(
        (target.endsWith('.html') || target.endsWith('.svg')) &&
          text(target).includes(' id="' + anchor + '"'),
        'Missing local fragment in ' + from,
      );
    }
    queue.add(target);
  }
  for (const file of queue) {
    seen.add(file);
    if (!/\.(html|css|js|svg)$/.test(file)) continue;
    const source = text(file);
    const reject = (pattern, why) => assert(!pattern.test(source), why + ' in ' + file);
    reject(fixture, 'Forbidden preview content');
    reject(sensitive, 'Possible credential');
    reject(remote, 'Unapproved origin');
    reject(/sourceMappingURL\s*=/, 'Source map');
    if (file.endsWith('.html') || file.endsWith('.svg')) {
      reject(markup, 'Forbidden markup');
      reject(/\b(?:href|src|srcset)\s*=\s*(?!")/i, 'Unexpected URL quoting');
      for (const [, attr, value] of source.matchAll(/\s(?:xlink:)?(src|href|srcset)="([^"]*)"/g)) {
        if (attr === 'srcset') {
          for (const item of value.split(',')) link(item.trim().split(/\s/)[0], file);
        } else link(value, file);
      }
      if (file.endsWith('.html')) {
        assert(
          source.includes('name="robots" content="noindex,nofollow"'),
          'Index guard in ' + file,
        );
        reject(/rel=["']canonical["']/i, 'Premature canonical URL');
        const rules = [...source.matchAll(/<meta\b[^>]*name=["'](?:robots|googlebot)["'][^>]*>/gi)];
        assert(
          rules.length === 1 && rules[0][0].includes('content="noindex,nofollow"'),
          'Unexpected crawler directive in ' + file,
        );
        assert(
          source.includes('content="https://nebulavisory.com/share.jpg"'),
          'Sharing image in ' + file,
        );
        queue.add('share.jpg');
        assert(
          !/<script\b/i.test(
            source.replace(/<script type="module" src="\/_astro\/[\w.-]+\.js"><\/script>/g, ''),
          ),
          'Inline or unexpected script in ' + file,
        );
      }
    }
    if (file.endsWith('.js')) {
      reject(risky, 'Forbidden client API');
      reject(/(?:import\s*\(|from\s*|import\s*)["'`](?!\.\/|\/_astro\/)/, 'Nonlocal module');
      // Only follow local Astro chunks and direct public art literals.
      for (const [, url] of source.matchAll(
        /["'`]((?:\.\/|\/_astro\/)[\w.-]+\.(?:css|js)|\/art\/[\w.-]+\.webp)["'`]/g,
      )) {
        link(url, file);
      }
    } else {
      reject(/@import\b/i, 'Unexpected CSS import');
      for (const [, url] of source.matchAll(/\burl\(\s*["']?([^)"'\s]+)["']?\s*\)/gi))
        link(url, file);
    }
  }
  for (const file of list) assert(seen.has(file), 'Unreferenced asset ' + file);
  const digest = createHash('sha256');
  for (const file of list) {
    const hash = createHash('sha256').update(bytes(file)).digest('hex');
    digest.update(hash + '  dist/' + file + '\n');
  }
  return digest.digest('hex');
}
if (import.meta.main) {
  const digest = checkBuild();
  console.log('Verified preview isolation across eight routes. Visitor manifest SHA-256 ' + digest);
}
