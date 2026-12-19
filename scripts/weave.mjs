// Bake six twisted bands from the same radial profile. Each endpoint coincides
// with a domain in Systems.astro. Only the selected connections animate.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  for (const width of [720, 1260]) {
    const data = await page.evaluate((width) => {
      const c = document.createElement('canvas');
      c.width = c.height = width;
      const g = c.getContext('2d');
      g.scale(width / 600, width / 600);
      g.fillStyle = '#020202';
      g.fillRect(0, 0, 600, 600);
      g.translate(300, 300);
      const { PI, cos, sin, pow } = Math,
        tau = PI * 2;
      function line(x, y, u, v, alpha) {
        g.strokeStyle = 'rgba(255,255,255,' + alpha + ')';
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(u, v);
        g.stroke();
      }
      g.lineWidth = 0.75;
      for (let i = 0; i < 360; i++) {
        g.rotate(tau / 360);
        line(0, 269, 0, i % 15 ? 272 : 280, i % 15 ? 0.36 : 0.75);
        if (!(i % 60)) line(0, 48, 0, 268, 0.27);
      }
      for (const r of [51, 59, 84, 166, 219, 261]) {
        g.beginPath();
        g.arc(0, 0, r, 0, tau);
        g.strokeStyle = '#ffffff58';
        g.setLineDash([1, r % 2 ? 4 : 2]);
        g.stroke();
      }
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 6; j++) {
        g.rotate(tau / 6);
        for (let i = 0; i <= 104; i++) {
          const a = (tau * i) / 105;
          g.beginPath();
          for (let k = 0; k <= 180; k++) {
            const t = k / 180,
              q = t * PI,
              twist = a + t * 4.1;
            const r =
              214 -
              94 * sin(q) +
              22 * cos(2 * q) +
              sin(q) * (38 * cos(twist) + 11 * cos(2 * twist)) +
              cos(q) * sin(a) * 13;
            const phi = 2.0943951 * t + sin(q) * (0.3 * sin(twist) + 0.25 * sin(q * 2));
            g.lineTo(r * sin(phi), -r * cos(phi));
          }
          g.strokeStyle =
            'rgba(242,242,242,' + (0.051 + 0.35 * pow(0.5 + 0.5 * sin(a - 0.65), 6)) + ')';
          g.lineWidth = i % 9 ? 0.78 : 1.15;
          g.setLineDash(i % 4 ? [0.82, 2.55] : []);
          g.stroke();
        }
      }
      return c.toDataURL('image/webp', 0.87).split(',')[1];
    }, width);
    writeFileSync(
      'public/art/weave' + (width === 720 ? '-small' : '') + '.webp',
      Buffer.from(data, 'base64'),
    );
  }
} finally {
  await browser.close();
}
