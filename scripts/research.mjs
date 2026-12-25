// Run from the repo root with Blender 4.3.2 and the locked Sharp build.
// These are scene-only Blender libraries. Select the named Scene explicitly.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

async function encode(file, n) {
  const sizes =
    n === 0
      ? [
          ['research', 1200, 83],
          ['research-small', 660, 81],
        ]
      : [
          [`section-${n}`, 720, 81],
          [`strip-${n}`, 180, 74],
        ];
  for (const [name, width, quality] of sizes) {
    await sharp(file)
      .resize(width)
      .blur(n === 0 && width === 1200 ? 0.78 : 0.48)
      .webp({ quality, smartSubsample: true })
      .toFile(`public/art/${name}.webp`);
  }
}

const scratch = mkdtempSync(join(tmpdir(), 'research-'));
try {
  for (let n = 0; n <= 4; n++) {
    const file = join(scratch, `plate-${n}-`);
    execFileSync(
      'blender',
      [
        '--background',
        '--factory-startup',
        '--disable-autoexec',
        `studies/research/plate-${n}.blend`,
        '--threads',
        '1',
        '-S',
        'Scene',
        '-o',
        file,
        '-f',
        '1',
      ],
      { stdio: 'inherit' },
    );
    await encode(file + '0001.png', n);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
