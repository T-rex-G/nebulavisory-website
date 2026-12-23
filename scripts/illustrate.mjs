// Original fibre exposures. Render off the visitor's main thread, during asset preparation only.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { stripTypeScriptTypes } from 'node:module';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  const code = readFileSync('src/scripts/geometry.ts', 'utf8').split('// Playback')[0];
  for (let s = 0; s < 4; s++) {
    const data = await page.evaluate(
      async ({ s, code }) => {
        const { filament, ends } = await import('data:text/javascript,' + encodeURIComponent(code));
        const { sin, cos, pow, PI, exp, sqrt } = Math;
        let seed = 133 + s;
        function r() {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          return seed / 4294967296;
        }
        const n = () => r() + r() + r() - 1.5;
        const canvas = document.createElement('canvas');
        canvas.width = 2880;
        canvas.height = 2400;
        const c = canvas.getContext('2d');
        c.scale(2, 2);
        c.fillStyle = '#060606';
        c.fillRect(0, 0, 1440, 1200);
        const white = '239,239,239',
          fire = '255,78,24';
        function glow(x, y, r, col, a, squash = 1) {
          c.save();
          c.translate(x, y);
          c.scale(1, squash);
          const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
          for (const [p, m] of [
            [0, 1],
            [0.12, 0.53],
            [0.41, 0.16],
            [1, 0],
          ])
            g.addColorStop(p, 'rgba(' + col + ',' + a * m + ')');
          c.fillStyle = g;
          c.fillRect(-r, -r, 2 * r, 2 * r);
          c.restore();
        }
        c.globalCompositeOperation = 'lighter';
        const base = (t) =>
          s === 1
            ? 606 + 66 * sin(8 * t)
            : s === 3
              ? 648 - 190 * sin(t * 5.6 - 1.25)
              : filament(s, t);
        const line = (t) => filament(s, t);
        glow(690, 600, 764, white, 0.133);
        const dot = (x, y, z) => c.fillRect(x - z / 2, y - z / 2, z, z);
        // Tilted cross sections expand at different depths along the same backbone.
        function loom(
          fn,
          width,
          pitch,
          phase,
          opacity,
          count,
          start = -0.06,
          end = 1.06,
          lit = false,
        ) {
          for (let j = 0; j < count; j++) {
            const a = r() * PI * 2,
              d = width * (0.27 + sqrt(r()) * 0.73),
              w = r(),
              offset = n() * 0.43;
            const strength = (0.06 + r() ** 3 * 0.63) * opacity;
            const freq = 12 + 6 * r(),
              loose = r() < 0.12;
            c.strokeStyle = c.fillStyle = 'rgb(' + (lit ? fire : white) + ')';
            const weight = 0.52 + 1.2 * w * w;
            let lastX, lastY;
            for (let i = 0; i <= 130; i++) {
              const t = start + ((end - start) * i) / 130;
              const angle = a + t * (pitch + offset) + 0.32 * sin(t * 6 + phase);
              const k = 0.66 + 0.3 * cos(phase + t * 10) + 0.12 * sin(t * 17 + a);
              const z = (sin(angle) * d) / width;
              const y = fn(t) + cos(angle) * d * k + sin(t * freq + a) * d * (loose ? 0.62 : 0.16);
              const x = t * 1440 + z * width * 0.29 * cos(phase + 5 * t);
              const light = pow(0.5 + 0.5 * cos(angle + phase + t * 3 + 0.34 * sin(t * 11)), 5);
              const depth = pow(0.5 + 0.5 * z, 1.5);
              const alpha =
                strength *
                (0.06 + light * 0.96 + depth * 0.27) *
                (0.68 + 0.32 * sin(t * 15 + phase));
              if (i) {
                c.globalAlpha = Math.min(1, alpha);
                c.lineWidth = weight;
                c.beginPath();
                c.moveTo(lastX, lastY);
                c.lineTo(x, y);
                c.stroke();
                if (r() < 0.043) {
                  c.globalAlpha = Math.min(1, alpha * 4 + 0.06);
                  dot(x, y, 1 + r() ** 3 * 4);
                }
              }
              lastX = x;
              lastY = y;
            }
          }
        }
        // Long focus, stray glints and fine distant fibres.
        for (let i = 0; i < 6700; i++) {
          const t = r(),
            x = t * 1440,
            y = base(t) + n() * 536,
            z = r();
          c.fillStyle = 'white';
          c.globalAlpha = r() ** 3 * 0.36;
          dot(x, y, 0.5 + z * z * 2.4);
        }
        if (s === 0) {
          loom((t) => line(t) - 535 / (1 + exp(14 * (t - 0.41))), 184, 5, 3, 0.76, 325);
          loom((t) => line(t) + 510 / (1 + exp(-13 * (t - 0.59))), 208, 7, 1, 1.22, 365);
          loom(line, 205, 8, 0, 1.05, 540);
        }
        if (s === 1) {
          loom((t) => base(t) + 136 + sin(t * 7) * 124, 184, 5, 1, 1.14, 488);
          loom(base, 112, 9, 3, 1.09, 421);
          loom(line, 91, 8, 1, 0.76, 192, -0.02, 0.761, true);
        }
        if (s === 2) {
          loom((t) => base(t) - 181, 109, 5, 4, 1.4, 439);
          loom((t) => base(t) + 128, 118, 10, 1, 0.97, 356, -0.1, 0.576);
          loom(line, 82, 7, 2, 1.2, 248, -0.1, 0.59, true);
        }
        if (s === 3) {
          loom(base, 129, 4, 4, 0.76, 305, -0.04, 0.423);
          loom(base, 129, 4, 4, 0.76, 305, 0.68, 1.1);
          loom(line, 146, 10, 0.4, 1.32, 577);
          c.setLineDash([13, 11]);
          c.lineWidth = 4;
          c.strokeStyle = 'white';
          c.globalAlpha = 0.78;
          c.beginPath();
          for (let i = 600; i < 980; i++) c.lineTo(i, base(i / 1440));
          c.stroke();
          c.setLineDash([]);
        }
        c.globalAlpha = 1;
        const target = ends[s],
          X = target * 1440,
          Y = line(target);
        // A single isolated endpoint; a mesh that deforms at a held action.
        if (s === 1) {
          glow(X, Y, 202, fire, 0.28);
          for (let j = 0; j < 4900; j++) {
            const a = r() * 2 * PI,
              d = r() * 2 - 1,
              b = sqrt(1 - d * d) * 98;
            c.fillStyle = 'rgb(' + (sin(a) > 0 ? fire : white) + ')';
            c.globalAlpha = 0.14 + r() * 0.72;
            dot(X + cos(a) * b, Y + d * 98, 1 + r() * 2);
          }
        }
        if (s === 2) {
          for (let y = -486; y < 492; y += 8) {
            for (let a = -1; a < 1; a += 0.018) {
              const h = exp(-((y * y) / 16800 + a * a * 6)),
                bend = 64 * sin(y / 162 + 1);
              const x = X + bend + 247 * a + 16 * sin(a * 6) - h * bend;
              const b = Y + y + 120 * a * (1 - y / 580);
              c.globalAlpha = (1 - (y / 500) ** 2) * (0.43 + 0.56 * r());
              c.fillStyle = 'rgb(' + (h > 0.21 ? fire : white) + ')';
              dot(x, b, 2.15 + 2.7 * h);
              c.globalAlpha *= 0.29;
              c.fillRect(x, b, 1, 7.4);
            }
          }
        }
        for (let i = 0; i < 1500; i++) {
          const t = r() * target;
          c.globalAlpha = r() ** 2 * 0.92;
          c.fillStyle = 'rgb(' + fire + ')';
          dot(t * 1440, line(t) + n() * 43, 1 + r() ** 3 * 4.5);
        }
        c.globalAlpha = 1;
        for (const [w, a] of [
          [77, 0.06],
          [37, 0.11],
          [18, 0.23],
          [9, 0.65],
          [5, 1],
          [2, 0.78],
        ]) {
          c.lineWidth = w;
          c.strokeStyle = 'rgba(' + (w <= 2 ? '255,190,122' : fire) + ',' + a + ')';
          c.beginPath();
          for (let x = 0; x <= X; x += 2) c.lineTo(x, line(x / 1440));
          c.stroke();
        }
        for (const t of [[0.24, 0.48, 0.77], [0.347, target], [target], [0.35, 0.737]][s]) {
          glow(1440 * t, line(t), 94, fire, 0.94);
          glow(1440 * t, line(t), 17, white, 1);
          glow(1440 * t, line(t), 162, fire, 0.38, 0.033);
        }
        c.globalCompositeOperation = 'source-over';
        for (const [x, y] of [
          [1440, 0],
          [0, 1200],
        ]) {
          const g = c.createLinearGradient(0, 0, x, y);
          for (const [p, a] of [
            [0, 1],
            [0.032, 0.74],
            [0.134, 0.12],
            [0.24, 0],
            [0.74, 0],
            [0.867, 0.12],
            [0.978, 0.73],
            [1, 1],
          ])
            g.addColorStop(p, 'rgba(6,6,6,' + a + ')');
          c.fillStyle = g;
          c.fillRect(0, 0, 1440, 1200);
        }
        return canvas.toDataURL('image/png').split(',')[1];
      },
      { s, code: stripTypeScriptTypes(code) },
    );
    const image = sharp(Buffer.from(data, 'base64'));
    for (const width of [1440, 744])
      await image
        .clone()
        .resize(width)
        .webp({ quality: 87 })
        .toFile('public/art/study-' + s + (width === 744 ? '-small' : '') + '.webp');
  }
} finally {
  await browser.close();
}
