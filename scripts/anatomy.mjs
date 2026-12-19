// Source study, independent of the responsive crop and lighting in the page.
// Fetch the v0.4 commit first when reproducing from a shallow checkout.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const baseline = 'b62fa1a998b88383191146c33206f13cdad7027e';
const output = 'docs/previews';
mkdirSync(output, { recursive: true });

const sources = [
  ['before', execFileSync('git', ['show', baseline + ':studies/hand.png']), 180],
  ['after', readFileSync('studies/hand.png'), 248],
];
const width = 1104;
const height = 600;
const divider = 2;
const plates = [];
for (const [label, source, top] of sources) {
  const image = sharp(source);
  const metadata = await image.metadata();
  assert.deepEqual([metadata.width, metadata.height], [1536, 1024]);
  await image
    .clone()
    .webp({ quality: 95, effort: 6 })
    .toFile(output + '/hand-' + label + '.webp');

  // Same source pixels per unit on both plates. Only the vertical origin
  // changes to keep all five fingertips visible in each pose.
  const input = await image.extract({ left: 50, top, width, height }).png().toBuffer();
  plates.push({ input, top: plates.length * (height + divider), left: 0 });
}
await sharp({
  create: { width, height: 2 * height + divider, channels: 3, background: '#414141' },
})
  .composite(plates)
  .webp({ quality: 95, effort: 6 })
  .toFile(output + '/hand-comparison.webp');
