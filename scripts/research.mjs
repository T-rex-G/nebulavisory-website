// Project-authored mathematical plates. Run from the root with the locked Sharp build.
// Only the responsive raster renditions are sent to a reader.
import sharp from 'sharp';
const { sin, cos, PI } = Math;
const point = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, i / (n - 1))).join('');
const ink = '#080808',
  orange = '#ff5427';
const line = (d, weight = 1, color = ink, alpha = 1, dash = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${weight}" opacity="${alpha}" stroke-dasharray="${dash || 'none'}"/>`;
const curve = (n, fn) => 'M' + repeat(n, (_, t) => fn(t) + ' ');
const dot = (x, y, r, fill = orange) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

// The source, shared formatter and both outputs are anchors. The thin
// family of strands is a bundle, not a measured count of requests.
function terminal(x, y, hot = false, r = 19) {
  return (
    dot(x, y, r + 7, 'white') + dot(x, y, r, hot ? orange : ink) + dot(x, y, r * 0.46, 'white')
  );
}
function branches() {
  let svg = '';
  const path = (v, choice) => {
    const end = 400 + choice * 205;
    return `M96 400 C245 ${400 + v * 365} 407 ${135 + v * 82} 565 400 C704 ${570 + v * 170} 875 ${end + v * 242} 1104 ${end}`;
  };
  for (const choice of [-1, 1]) {
    svg += repeat(80, (i, t) => line(path(2 * t - 1, choice), i % 7 === 0 ? 3.2 : 1.4, ink, 0.78));
  }
  // A single value follows a call into the public formatter.
  const tracked = path(-0.12, -1);
  return (
    svg +
    line(tracked, 15, 'white') +
    line(tracked, 8, orange) +
    terminal(96, 400, true) +
    terminal(565, 400, true, 23) +
    terminal(1104, 195, true) +
    terminal(1104, 605)
  );
}

// Two actors follow separate paths into the same decoy. The matching
// endpoint is the only shared observation and cannot establish intent.
function observation() {
  let svg = '';
  for (const reverse of [false, true]) {
    const path = (t) => `M118 400 C118 ${55 + 255 * t} 699 ${43 + 440 * t} 600 400`;
    const bundle = repeat(118, (i, v) =>
      line(path(v), i % 7 === 0 ? 3.2 : 1.4, ink, 0.56 + 0.37 * v),
    );
    svg += `<g transform="${reverse ? 'rotate(180 600 400)' : ''}">${bundle}${line(path(0.45), 13, 'white')}${line(path(0.45), 7, orange)}${terminal(118, 400)}</g>`;
  }
  return svg + terminal(600, 400, true, 31);
}

// Control and variant share an input. A single alternative diverges from the control.
function compare() {
  let svg = '';
  for (const j of [-1, 1]) {
    svg += repeat(90, (_, v) =>
      line(
        curve(180, (t) => {
          const w = v - 0.5;
          const x = 76 + t * 1048;
          const y =
            400 +
            230 * j * sin(t * PI) ** 1.55 +
            210 * w * cos(PI * t * 2.4) +
            28 * sin(13 * t + w * 4);
          return point(x, 0.91 * y + 29);
        }),
        2.5,
        ink,
        0.76,
      ),
    );
  }
  return (
    svg + line('M76 400C455 498 333 109 635 174S845 511 1124 400', 9, orange) + dot(635, 174, 18)
  );
}

// Two repeated observations and an unusual contact. Density is illustrative.
function decoy() {
  let svg = '';
  for (const [x, y] of [
    [395, 361],
    [785, 448],
  ]) {
    svg += repeat(
      70,
      (_, v) =>
        `<circle cx="${x}" cy="${y}" r="${25 + 312 * v}" stroke="#111" fill="none" stroke-width="${1 + 2 * cos(v * 9) ** 2}"/>`,
    );
  }
  return svg + line('M606 95V704', 5, orange, '1', '9 8') + dot(606, 346, 23);
}

// The admitted action fits the permission. The other stops on the near side.
function scope() {
  let svg = '';
  for (let i = 0; i < 72; i++) {
    const d = i * 3;
    svg += line(
      `M95 ${105 + d} C371 ${105 + d} 446 ${217 + d * 0.19} 670 ${217 + d * 0.19} S847 ${105 + d} 1105 ${105 + d}`,
      1.8,
    );
    svg += line(
      `M95 ${459 + d} C343 ${459 + d} 495 ${450 + d} 647 ${565 + 94 * cos((i / 72) * PI)}`,
      1.8,
    );
  }
  return svg + line('M670 49V188M670 286V752', 9, orange) + dot(646, 563, 16);
}

// Two permission lists in the same order. Only the middle grant differs.
// Outline means absent, hatching means permitted. No measured quantities.
function restore() {
  let svg = '';
  for (const y of [130, 490]) {
    for (let i = 0; i < 7; i++) {
      const x = 88 + i * 150,
        width = 120;
      const returned = i === 3 && y === 490;
      const grant = returned || [0, 1, 4, 6].includes(i);
      const color = returned ? orange : ink;
      svg += line(
        `M${x} ${y} h${width}v176h-${width}z`,
        3,
        color,
        grant ? 1 : 0.6,
        grant ? '' : '12 7',
      );
      if (grant) svg += repeat(18, (_, t) => line(`M${x + 6 + 108 * t} ${y + 6} v164`, 3.5, color));
    }
  }
  return svg + line('M598 320V472M580 453L598 472L616 453', 7, orange);
}

async function encode(content, outputs) {
  const svg = Buffer.from(
    `<svg width="2400" height="1600" viewBox="0 0 1200 800" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="800" fill="white"/>${content}</svg>`,
  );
  for (const [name, width, q] of outputs)
    await sharp(svg)
      .resize(width)
      .webp({ quality: q, smartSubsample: true })
      .toFile('public/art/' + name + '.webp');
}
for (const [name, render] of [
  ['research', observation],
  ['technology', branches],
])
  await encode(render(), [
    [name, 1200, 86],
    [name + '-small', 660, 82],
  ]);
for (const [i, render] of [compare, decoy, scope, restore].entries())
  await encode(render(), [
    ['section-' + (i + 1), 720, 83],
    ['strip-' + (i + 1), 180, 74],
  ]);
