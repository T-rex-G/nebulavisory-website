// Offline study artwork. Run from this folder with a local Chromium path.
// Visible folds are particles sampled on a twisted, pleated annulus.
import { chromium } from 'playwright';
import sharp from 'sharp';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  for (const [file, size, phase] of [
    ['tide', 1800, 0],
    ['tide-narrow', 884, 0],
    ['tide-turn', 1200, 1.5],
  ]) {
    const pixels = await page.evaluate(
      ({ size, phase }) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const c = canvas.getContext('2d');
        c.fillStyle = 'black';
        c.fillRect(0, 0, size, size);
        c.scale(size / 1100, size / 1100);
        c.translate(555, 540);
        let seed = 118;
        function rand() {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          return seed / 4294967296;
        }
        const { sin, cos, PI, pow } = Math;
        function at(i, v) {
          const a = i + 0.22 * sin(3 * i + phase) + 0.33 * v + 0.14 * sin(5 * i + v * 3);
          const h =
            sin(i * 3 + v * 3 + phase) + 0.38 * cos(i * 6 - v * 6) + 0.19 * cos(15 * i + v * 7);
          const r =
            130 +
            v * (275 + 85 * sin(i * 3 + 0.4 + phase) + 50 * cos(5 * i)) +
            h * (32 + v * 42) -
            28 * sin(3 * i + phase);
          return [r * cos(a) + v * 62 * sin(2 * i + phase), r * sin(a) - 30 * v * cos(2 * i), h];
        }
        c.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 430; j++) {
          let v = j / 430;
          const k = rand(),
            special = j === 86 || j === 88 || j === 102 || j === 330;
          let last = at(0, v);
          for (let i = 0; i <= 2150; i++) {
            const t = (2 * PI * i) / 2150,
              p = at(t, v);
            const fog = 0.5 + 0.5 * cos(2 * t + v * 6 + phase);
            const crest = pow(0.5 + 0.5 * sin(t * 5 + v * 13 + sin(t * 2) * 2), 4);
            const alpha = (0.115 + 0.72 * crest + 0.36 * fog) * (0.25 + 0.75 * k);
            const spread = rand() < 0.03 ? 36 : rand() < 0.08 ? 7 : 0.14;
            const r = 0.24 + rand() * 0.58 + (rand() < 0.006 ? rand() * 1.5 : 0);
            const orange = special || (j > 85 && j < 110 && rand() < 0.66);
            c.fillStyle = c.strokeStyle = orange ? '#ff4815' : '#f2f2f2';
            if (j % 5 === 0 || special) {
              c.globalAlpha = special ? 0.87 : alpha * 0.85;
              c.lineWidth = special ? 1.05 : 0.74;
              c.beginPath();
              c.moveTo(last[0], last[1]);
              c.lineTo(p[0], p[1]);
              c.stroke();
            }
            c.globalAlpha = alpha * (0.35 + rand()) * (spread > 5 ? 1.35 : 1);
            c.fillRect(p[0] + spread * (rand() - 0.5), p[1] + spread * (rand() - 0.5), r, r);
            last = p;
          }
        }
        return canvas.toDataURL();
      },
      { size, phase },
    );
    await sharp(Buffer.from(pixels.split(',')[1], 'base64'))
      .webp({ quality: 88 })
      .toFile(file + '.webp');
  }
} finally {
  await browser.close();
}
