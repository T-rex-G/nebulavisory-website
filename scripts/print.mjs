// Print masters for the synthetic case. All dimensions are in local drawing units.
// Render locally with the same two letterforms the site uses. No page or asset requests.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

export const orange = '#ff5427';
export const black = '#171717';
const src = (font) =>
  readFileSync(
    'node_modules/@fontsource-variable/' + font + '/files/' + font + '-latin-wght-normal.woff2',
  ).toString('base64');
const faces = ['instrument-sans', 'geist-mono']
  .map(
    (font, i) =>
      `@font-face {font-family:${i ? 'Mono' : 'Instrument'};font-weight:100 900;src:url(data:font/woff2;base64,${src(font)})}`,
  )
  .join('');
export const rect = (x, y, w, h, fill, r = 0, props = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${props}/>`;
export const line = (path, color = black, width = 1, props = '') =>
  `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" ${props}/>`;
export const path = (path, color, props = '') => `<path d="${path}" fill="${color}" ${props}/>`;
export const text = (x, y, s, t, color = black, w = 570, mono = false, anchor = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${mono ? 'Mono' : 'Instrument'}" font-size="${s}" font-weight="${w}" letter-spacing="${mono ? '.006em' : '-.035em'}" fill="${color}">${t}</text>`;
export const mono = (x, y, s, t, c = black, w = 530, a = 'start') =>
  text(x, y, s, t, c, w, true, a);
export const group = (motion, body, attrs = '') => `<g transform="${motion}" ${attrs}>${body}</g>`;
export const circle = (x, y, r, fill, attrs = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attrs}/>`;
export const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
const grad = (id, colors, axis = 'x2="1" y2=".6"') =>
  `<linearGradient id="${id}" ${axis}>${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
const defs = `<defs>
${grad('stock', ['#fff', '#f6f6f6', '#f0f0f0', '#d4d4d4'])}
${grad('black', ['#414141', '#222', '#191919', '#101010'])}
${grad('metal', ['#181818', '#dedede', '#fff', '#6a6a6a', '#191919', '#aaa', '#f8f8f8', '#333'])}
${grad('tab', ['#ff7349', '#ff5427', '#f34718'])}
${grad('rim', ['#202020', '#444', '#1a1a1a', '#121212', '#070707'], 'x2=".1" y2="1"')}
${grad('fold', ['#999', '#eee', '#fff', '#bbb'])}
<pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(26)"><path d="M1 0V4" stroke="#000" stroke-opacity=".27" stroke-width=".9"/></pattern>
<pattern id="void" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" stroke="#222" stroke-opacity=".57" stroke-width="2"/></pattern>
<filter id="shadow" x="-35%" width="180%" y="-40%" height="200%"><feDropShadow dx="4" dy="13" stdDeviation="10" flood-color="#000" flood-opacity=".24"/><feDropShadow dx="2" dy="3" stdDeviation="2" flood-opacity=".3"/></filter>
<filter id="contact" x="-50%" y="-50%" width="200%" height="210%"><feDropShadow dx="0" dy="3" stdDeviation="2.2" flood-opacity=".6"/></filter>
<radialGradient id="lens" cx=".38" cy=".34" r=".65"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".83" stop-color="#ccc" stop-opacity=".04"/><stop offset="1" stop-color="#222" stop-opacity=".33"/></radialGradient>
</defs>`;
export const shadow = 'filter="url(#shadow)"';
export const emboss = 'filter="url(#contact)"';
// Die-cut document with a small folded corner, a crease and a printed edge.
export function sheet(w, h, content, fold = 32, dark = false) {
  const cut = `M0 0H${w - fold}L${w} ${fold}V${h}H0Z`;
  return group(
    '',
    path(
      cut,
      dark ? 'url(#black)' : 'url(#stock)',
      'stroke="' + (dark ? '#888' : '#ccc') + '" stroke-width="1"',
    ) +
      (fold ? path(`M${w - fold} 0v${fold}h${fold}Z`, 'url(#fold)', emboss) : '') +
      content,
    shadow,
  );
}
export function clip(x, y, angle = -10) {
  const shape = 'M24 13V-10C24-31 -6-31 -6-10V65C-6 84 17 84 17 65V4C17-3 5-3 5 4V54';
  return group(
    `translate(${x} ${y}) rotate(${angle})`,
    line(shape, '#444', 6, 'stroke-linecap="round"') +
      line(shape, 'url(#metal)', 4, 'stroke-linecap="round"') +
      line(shape, '#fff', 0.8),
    emboss,
  );
}
export function file(w, h, content, spine = 60) {
  const tab = `M0 22Q0 12 10 12H${w * 0.44}L${w * 0.44 + 24} 38H${w - 8}Q${w} 38 ${w} 46V${h}H0Z`;
  return group(
    '',
    path(tab, 'url(#rim)', 'stroke="#8a8a8a" stroke-width="1.25"') +
      path(tab, 'url(#weave)') +
      rect(w - 67, 46, 74, 86, 'url(#tab)', 4) +
      rect(12, 52, w - 18, h - 62, '#a3a3a3') +
      repeat(5, (i) => rect(13 - i, 54 + i, w - 19, h - 64, '#ddd', 2, 'stroke="#5d5d5d"')) +
      rect(0, spine, w, h - spine, 'url(#black)', 5, 'stroke="#888"') +
      rect(0, spine, w, h - spine, 'url(#weave)', 5) +
      line(`M3 ${h - 8}H${w - 3}M3 ${h - 12}H${w - 3}`, '#555', 1) +
      content,
    shadow,
  );
}
export function tag(x, y, t, w = 180) {
  return group(
    `translate(${x} ${y})`,
    rect(0, 0, w, 49, 'url(#tab)', 1) + mono(w / 2, 36, 35, t, black, 700, 'middle'),
  );
}
export function stamp(x, y, width, t, angle = -6, light = false) {
  const c = light ? orange : '#a12a08';
  return group(
    `translate(${x} ${y}) rotate(${angle})`,
    rect(0, 0, width, 54, 'none', 4, `stroke="${c}" stroke-width="3"`) +
      rect(5, 5, width - 10, 44, 'none', 0, `stroke="${c}" stroke-width="1"`) +
      mono(width / 2, 37, 29, t, c, 680, 'middle'),
  );
}
export async function print(plates) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ deviceScaleFactor: 3 });
    for (const { height, art, dark, outputs } of plates) {
      await page.setViewportSize({ width: 720, height });
      await page.setContent(
        `<style>${faces}body{margin:0;background:${dark ? '#060606' : 'white'}}</style><svg width="720" height="${height}" xmlns="http://www.w3.org/2000/svg">${defs}${art}</svg>`,
      );
      await page.evaluate(() => document.fonts.ready);
      const png = await page.screenshot();
      for (const [name, width, quality] of outputs)
        await sharp(png)
          .resize(width)
          .webp({ quality, smartSubsample: true })
          .toFile('public/art/' + name + '.webp');
    }
  } finally {
    await browser.close();
  }
}
