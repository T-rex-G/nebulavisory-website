// Original engraved line studies. Rasterize at build preparation time only.
// Shared coordinate system in design pixels. No remote assets or client-side render loop.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  for (const [name, width, height, density] of [
    ['fold', 1440, 462, 1.75],
    ['orbits', 672, 500, 2],
    ['relay', 610, 550, 2],
    ['interval', 600, 460, 2],
  ]) {
    for (const scale of [density, name === 'fold' ? 1 : 1.27]) {
      const uri = await page.evaluate(
        ({ name, width, height, scale }) => {
          const c = document.createElement('canvas');
          c.width = width * scale;
          c.height = height * scale;
          const ctx = c.getContext('2d');
          ctx.scale(scale, scale);
          const { PI, cos, sin, pow } = Math;
          const tau = 2 * PI;
          const ink = '#020202',
            fire = '#ff5427',
            paper = '#f5f5f5';
          ctx.fillStyle = ink;
          ctx.fillRect(0, 0, width, height);
          function pen(color, weight, opacity = 1, dash = []) {
            ctx.globalAlpha = opacity;
            ctx.strokeStyle = color;
            ctx.lineWidth = weight;
            ctx.setLineDash(dash);
            ctx.beginPath();
          }
          function curve(steps, at) {
            for (let i = 0; i <= steps; i++) ctx.lineTo(...at(i / steps));
            ctx.stroke();
          }
          function ring(x, y, r, color = paper, alpha = 1, w = 1, dash = []) {
            pen(color, w, alpha, dash);
            ctx.arc(x, y, r, 0, tau);
            ctx.stroke();
          }
          function point(x, y) {
            ring(x, y, 12, fire, 1, 1.4);
            ring(x, y, 17, fire, 0.8, 1, [1, 4]);
            ring(x, y, 5, ink, 1, 10);
            ring(x, y, 2, fire, 1, 4);
          }
          if (name === 'fold') {
            // Silvery ruled surfaces share an inflection. A single filament crosses the seam.
            for (let layer = 0; layer < 2; layer++) {
              const path = (t, u) => [
                width * t,
                232 +
                  (layer ? 1 : -1) *
                    (38 +
                      (85 + u * 150) *
                        sin((t - 0.06) * tau + u * 1.25 + layer * 0.6) *
                        (0.63 + 0.33 * cos(t * 4 * PI + 2.5)) +
                      55 * cos(t * 15 - u * 3.7) +
                      30 * sin(t * 6 - u * 4)),
              ];
              for (let n = 0; n <= 142; n++) {
                const u = n / 142;
                pen(
                  paper,
                  n % 9 === 0 ? 1.2 : 0.77,
                  0.18 + 0.68 * pow(cos(PI * u * 1.3 + layer + 0.2), 2),
                  layer ? [1.75, 1.65] : [],
                );
                curve(520, (t) => path(t, u));
              }
              if (layer === 1) {
                pen(fire, 2.6);
                curve(560, (t) => path(t, 0.53));
                for (const x of [0.21, 0.57, 0.85]) point(...path(x, 0.53));
              }
            }
          }
          if (name === 'orbits') {
            ctx.translate(336, 250);
            // Four chapter positions on a shared tilted reference plane.
            for (let n = 0; n < 152; n++) {
              const u = n / 151;
              pen(
                paper,
                n % 9 === 0 ? 1.35 : 0.88,
                0.19 + 0.63 * pow(cos(u * PI * 2 + 0.72), 2),
                n % 3 === 0 ? [1, 2] : [],
              );
              ctx.ellipse(0, 0, 266 - u * 58, 28 + u * 157, -0.65 + u * 1.29, 0, tau);
              ctx.stroke();
            }
            for (const r of [191, 216, 225])
              ring(0, 0, r, paper, 0.38, 1, r === 216 ? [1, 2] : [11, 24]);
            const route = (t) => [
              284 * cos(t) * cos(0.49) + 120 * sin(t) * sin(0.49),
              -284 * cos(t) * sin(0.49) + 120 * sin(t) * cos(0.49),
            ];
            pen(fire, 2.4);
            curve(400, (t) => route(t * tau));
            for (const t of [0.52, 2.08, 3.68, 5.18]) point(...route(t));
          }
          if (name === 'relay') {
            // Two bundles diverge to independent destinations.
            for (let sign of [-1, 1]) {
              const path = (t, u) => [
                24 + 589 * t,
                275 +
                  sign * (18 + (195 * (1 - cos(PI * t))) / 2) +
                  sin(t * PI * 2 - 0.5 + u * 3.8) * (0.3 + sin(PI * t)) * 100 * (1 - 0.43 * t),
              ];
              for (let n = 0; n < 99; n++) {
                const u = n / 98;
                pen(paper, 1.72, 0.18 + 0.79 * pow(cos(u * 4 + 0.4), 2), [
                  1,
                  2.6 + 1.3 * sin(u * PI),
                ]);
                curve(655, (t) => path(t, u));
              }
              pen(fire, 2);
              curve(422, (t) => path(t, 0.52));
              point(...path(0.735, 0.52));
            }
          }
          if (name === 'interval') {
            ctx.translate(300, 230);
            for (let n = 0; n < 256; n++) {
              const a = (n * tau) / 256;
              pen(paper, n % 8 ? 1 : 1.74, 0.18 + 0.65 * pow(cos(a * 2 - 1.3), 2));
              ctx.moveTo(94 * cos(a), 94 * sin(a));
              ctx.lineTo(180 * cos(a + 0.59), 180 * sin(a + 0.59));
              ctx.lineTo(202 * cos(a + 0.6), 202 * sin(a + 0.6));
              ctx.stroke();
            }
            ring(0, 0, 215, paper, 0.5, 1, [1, 5]);
            ring(0, 0, 86, fire, 0.9, 1.6, [25, 9]);
            for (let n = 0; n < 4; n++) {
              pen(fire, 2);
              ctx.moveTo(190, 0);
              ctx.lineTo(220, 0);
              ctx.stroke();
              ctx.rotate(PI / 2);
            }
            pen(fire, 2.5);
            ctx.moveTo(-270, 0);
            ctx.lineTo(-25, 0);
            ctx.stroke();
            point(-25, 0);
            pen(paper, 1.7, 0.75, [4, 6]);
            ctx.moveTo(25, 0);
            ctx.lineTo(270, 0);
            ctx.stroke();
            pen(paper, 2.5);
            ctx.moveTo(0, -32);
            ctx.lineTo(0, 32);
            ctx.stroke();
          }
          return c.toDataURL('image/webp', 0.89);
        },
        { name, width, height, scale },
      );
      writeFileSync(
        'public/art/' + name + (scale === density ? '' : '-small') + '.webp',
        Buffer.from(uri.split(',')[1], 'base64'),
      );
    }
  }
} finally {
  await browser.close();
}
