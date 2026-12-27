// Project-authored mathematical plates. Run from the root with the locked Sharp build.
// Only the responsive raster renditions are sent to a reader.
import sharp from 'sharp';
const { sin, cos, PI, exp } = Math;
const point = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, i / (n - 1))).join('');
const ink = '#080808',
  orange = '#ff5427';
const line = (d, weight = 1, color = ink, alpha = 1, dash = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${weight}" opacity="${alpha}" stroke-dasharray="${dash || 'none'}"/>`;
const curve = (n, fn) => 'M' + repeat(n, (_, t) => fn(t) + ' ');
const dot = (x, y, r, fill = orange) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

// Technology. Branches of different widths converge on the same three observations.
function branches() {
  const path = (t, v) => {
    const w = (v - 0.5) * 2;
    const a = t * PI * 2;
    const x = 40 + 1120 * t + w * 54 * sin(a * 2 + 0.4);
    const y =
      410 -
      140 * sin(a - 0.45) +
      w * 145 * cos(a + 0.38) +
      116 * sin(a * 1.65 + w * 1.1) * cos(a * 0.63 + w) +
      55 * sin(a * 2.1 + w * 3);
    return [x, 0.94 * y + 10];
  };
  let svg = repeat(15, (_, u) =>
    repeat(7, (_, i) =>
      line(
        curve(213, (t) => point(...path(t, u + 0.034 * i))),
        1.56,
        ink,
        0.6 + 0.26 * sin(u * PI) ** 2,
      ),
    ),
  );
  for (const v of [0.1, 0.48, 0.84]) {
    svg += line(
      curve(176, (t) => point(...path(t, v))),
      5,
      orange,
    );
    for (const t of [0.18, 0.5, 0.78]) svg += dot(...path(t, v), 9);
  }
  return svg;
}

// A light interpretation of Current's signal boundary. One half-twist
// joins the two opposite edges of the band.
function fold() {
  const foldPoint = (u, v) => {
    const a = u * 2 * PI;
    const b = v - 0.5;
    const radius = 313 + b * 308 * cos(a * 0.5 + 0.65) + 52 * cos(3 * a + 0.8);
    const wave = sin(a * 2 - 0.7) * 85 + 268 * b * sin(a * 0.5 + 0.65);
    const x = 616 + 1.08 * radius * cos(a) + 0.8 * wave;
    const y = 400 + 0.7 * radius * sin(a) + 0.85 * wave - 49 * cos(a);
    return point(x, 0.91 * y + 29);
  };
  return (
    repeat(11, (_, v) =>
      repeat(7, (_, f) =>
        line(
          curve(286, (t) => foldPoint(t, v * 0.94 + f * 0.057)),
          1.95,
          ink,
          0.9,
        ),
      ),
    ) +
    repeat(2, (_, v) =>
      line(
        curve(428, (t) => foldPoint(t, 0.14 + 0.72 * v)),
        6,
        orange,
      ),
    )
  );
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

// Two offset ledger impressions. One of the grants survives restoration.
function restore() {
  const track = (y, active) =>
    repeat(64, (i, v) => {
      const lift = i > 36 && i < 43 && active ? 1 : 0;
      const start = y - 104 - 56 * sin(16 * v) - 115 * exp(-((v - 0.32) ** 2) / 0.002);
      const h = lift ? y - 243 : start;
      return line(`M${83 + i * 16} ${h}V${y}`, 6 + (i % 5) * 1.6, lift ? orange : ink);
    });
  return track(341, false) + track(712, true) + line('M71 390H1122', 1.5, ink, 0.65, '6 8');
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
  ['research', fold],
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
