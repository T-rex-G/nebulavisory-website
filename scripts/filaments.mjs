// Draw original, static macro plates. The visitor downloads only locally encoded WebPs.
// Rebuild with node scripts/filaments.mjs after installing the locked dependencies.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  for (let subject = 0; subject < 5; subject++) {
    const png = await page.evaluate((subject) => {
      const { cos, sin, PI, exp, pow, abs, min, max } = Math;
      let seed = 3217 + subject;
      const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      const canvas = document.createElement('canvas'),
        g = canvas.getContext('2d');
      const W = subject ? 720 : 1200,
        H = subject ? 480 : 500,
        S = subject ? 2 : 2.4;
      canvas.width = W * S;
      canvas.height = H * S;
      g.scale(S, S);
      g.fillStyle = '#020202';
      g.fillRect(0, 0, W, H);
      const tau = PI * 2;
      const span = (x, a, b) => min(1, max(0, (x - a) / (b - a)));
      const bell = (x, w) => exp(-(x * x) / (w * w));
      const ember = '#ff5427';
      const silver = '#ededed';
      function flare(x, y, r, color, a = 0.6) {
        const grad = g.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, color);
        grad.addColorStop(0.09, color + 'ad');
        grad.addColorStop(0.35, color + '38');
        grad.addColorStop(1, color + '00');
        g.fillStyle = grad;
        g.globalAlpha = a;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      function line(points, c, alpha, width) {
        g.beginPath();
        g.lineWidth = width;
        g.strokeStyle = c;
        g.globalAlpha = alpha;
        g.moveTo(...points[0]);
        for (let i = 1; i < points.length; i++) g.lineTo(...points[i]);
        g.stroke();
      }
      function filament1(t, route) {
        const x = t * W;
        const w = span(t, 0.36, 0.78);
        const split = w * w * (3 - 2 * w);
        return [x, 320 - 91 * span(t, 0, 0.58) + 45 * cos(1.2 + 7 * t) + split * route * 141];
      }
      function thread(fn, radius, count, burn, twist, highlight) {
        const color = g.createLinearGradient(0, H * 0.9, W, H * 0.2);
        for (let k = 0; k < 27; k++) {
          const t = k / 26;
          const v = Math.round(
            14 + 230 * pow(abs(sin(highlight + 10 * t + 0.51 * cos(15 * t))), 4),
          );
          color.addColorStop(t, 'rgb(' + [v, v, v] + ')');
        }
        for (let j = 0; j < count; j++) {
          const angle = tau * random(),
            loose = j % 11 === 0;
          const k = (0.68 + random() * 0.32) * (loose ? 1 + random() * 0.9 : 1),
            r = radius * k;
          const hot = burn && j % 12 === 1;
          const path = [];
          const n = 116;
          for (let i = 0; i <= n; i++) {
            const t = i / n;
            const [x, y, z, w, tilt] = fn(t);
            const theta = angle + twist * (t + 0.07 * sin(t * 9 + 1));
            let off = (cos(theta) + 0.27 * sin(theta * 3 + sin(4 * t))) * r * z;
            path.push([x + sin(theta) * r * w + off * tilt, y + off]);
          }
          line(
            path,
            hot ? ember : color,
            (loose ? 0.095 : 0.24) * (0.45 + random() * 1.55),
            0.32 + random() * 0.9,
          );
          if (!loose && j % 3 === 0) {
            const i = Math.floor(random() * (n - 9));
            line(
              path.slice(i, i + 1 + Math.ceil(random() * 4)),
              hot ? '#ffb78e' : silver,
              random() * 0.45,
              0.36 + random() * 0.52,
            );
          }
          if (j % 2 === 0) {
            const i = Math.floor(random() * (n - 2));
            const [x, y] = path[i],
              r = random() ** 4 * 1.5 + 0.26;
            g.fillStyle = hot ? ember : silver;
            g.globalAlpha = 0.22 + random() * 0.63;
            g.beginPath();
            g.arc(x, y, r, 0, tau);
            g.fill();
          }
        }
      }
      g.globalCompositeOperation = 'screen';
      // Diffuse particles in front of the plane of focus.
      for (let i = 0; i < 10000; i++) {
        const u = random(),
          v = random(),
          s = !subject ? 1 : 0.58;
        const b = bell(v - 0.48, 0.31) * bell(u - 0.5, 0.4);
        g.fillStyle = silver;
        g.globalAlpha = random() * b * 0.6;
        const n = (0.25 + random() ** 9 * 1.6) * s;
        g.fillRect(u * W, v * H, n, n);
      }
      if (!subject) {
        for (let i = -1; i <= 1; i++) {
          const route = i;
          const bundle = (t) => {
            const [x, y] = filament1(t, route);
            const pinch = 0.2 + 0.8 * (1 - bell(t - 0.44, 0.13));
            return [
              x,
              y + sin(t * 7 + route) * 36 * pinch,
              (0.6 + 0.25 * sin(12 * t + i)) * pinch,
              0.38 * pinch,
              -0.65,
            ];
          };
          thread(bundle, 106, 410, i === 0, 6 + i, i * 0.9 - 0.8);
        }
        // A glancing cut through a bundle of unknown dependencies.
        for (let k = 0; k < 2; k++) {
          for (let i = 0; i < 44; i++) {
            const x = 504 + i * 0.25 + k * 278;
            const y = 243 + k * 33;
            const h = 202 * bell(i - 10, 42);
            g.setLineDash(i === 0 ? [4, 3] : []);
            line(
              [
                [x - 74, y + h],
                [x + 74, y - h],
              ],
              i === 0 ? silver : '#c2c2c2',
              i === 0 ? 0.9 : 0.023,
              1,
            );
          }
        }
        flare(518, 210, 113, ember, 0.6);
        flare(936, 279, 75, ember, 0.65);
      } else if (subject === 1) {
        // Interleaved calls that converge at a shared dependency.
        for (let i = -1; i <= 1; i++) {
          thread(
            (t) => [
              t * W,
              248 + i * 140 * cos(2.7 * t + 0.08),
              0.62 + 0.43 * cos(6 * t + 0.13),
              0.31,
              -0.66,
            ],
            56,
            200,
            i === 0,
            7,
            1.4 * i,
          );
        }
        flare(386, 244, 135, ember, 0.9);
      } else if (subject === 2) {
        // Repeated activity and one diversion.
        for (let i = 0; i < 49; i++) {
          const shift = i * 7.15;
          const paths = [];
          for (let x = -1; x <= W; x += 3) {
            const b = x / W,
              divert = i > 30 && i < 36;
            const y =
              83 + shift + 50 * sin(b * 6.2 + i * 0.064) + (divert ? 122 * bell(x - 413, 64) : 0);
            paths.push([x, y]);
          }
          line(
            paths,
            i > 30 && i < 36 ? ember : silver,
            i > 30 && i < 36 ? 0.9 : 0.13 + random() * 0.42,
            0.8 + random() * 0.4,
          );
          for (let k = 0; k < 100; k++) {
            const index = Math.floor(random() * (paths.length - 2));
            const a = paths[index],
              b = paths[index + 1];
            line([a, b], silver, 0.45 * random(), 1.2);
          }
        }
        flare(413, 403, 103, ember, 0.58);
      } else if (subject === 3) {
        // Several proposals terminate at a narrow authority boundary.
        for (let i = 0; i < 7; i++) {
          thread(
            (t) => [t * 429 - 20, 99 + 47 * i + 33 * sin(t * 5 + i * 0.6), 0.58, 0.16, -0.15],
            28,
            90,
            true,
            5,
            0.4 * i,
          );
        }
        for (let k = 0; k < 240; k++) {
          const x = 411 + random() * 40;
          const z = sin((PI * (x - 411)) / 40);
          line(
            [
              [x, 37 + random() * 80],
              [x, 410 + random() * 50],
            ],
            silver,
            0.04 * z,
            0.7,
          );
        }
        thread(
          (t) => [t * W + 327, 200 + 18 * sin(t * 4), 0.25 + 0.42 * t, 0.09, 0.16],
          45,
          230,
          false,
          9,
          0.1,
        );
        flare(407, 259, 145, ember, 0.7);
      } else {
        // A revised trace must be checked against a retained reference.
        for (let i = 0; i < 3; i++) {
          thread(
            (t) => [
              t * W,
              115 + 114 * i + 52 * sin(t * 8) + (i === 1 ? 85 * bell(t - 0.41, 0.08) : 0),
              0.43 + 0.25 * sin(11 * t + 0.1),
              0.36,
              -0.4,
            ],
            44,
            220,
            i === 1,
            8,
            0.35 + i * 0.75,
          );
        }
        flare(305, 297, 96, ember, 0.7);
      }
      const shade = g.createLinearGradient(0, 0, W, 0);
      for (const [at, v] of [
        [0, 1],
        [0.12, 0.1],
        [0.45, 0],
        [0.88, 0.1],
        [1, 1],
      ])
        shade.addColorStop(at, 'rgba(2,2,2,' + v + ')');
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      g.fillStyle = shade;
      g.fillRect(0, 0, W, H);
      return canvas.toDataURL().split(',')[1];
    }, subject);
    const source = sharp(Buffer.from(png, 'base64'));
    for (const [name, w, q] of subject
      ? [
          [`section-${subject}`, 720, 78],
          [`strip-${subject}`, 300, 62],
        ]
      : [
          ['fork', 1800, 82],
          ['fork-small', 900, 79],
        ]) {
      const stats = await source
        .clone()
        .resize(w)
        .webp({ quality: q, effort: 5 })
        .toFile('public/art/' + name + '.webp');
      console.log(name, stats.size);
    }
  }
} finally {
  await browser.close();
}
