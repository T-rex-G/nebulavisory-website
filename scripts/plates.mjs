// Original engraved line studies. Rasterize at build preparation time only.
// Shared coordinate system in design pixels. No remote assets or client-side render loop.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  for (const [name, width, height, density] of [['relay', 610, 550, 2]]) {
    for (const scale of [density, 1.27]) {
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
