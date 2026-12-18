// Pose the isolated CC0 hand once at preparation time. Save only the visible
// vertices, their lighting and two short joint displacements for the browser.
import { readFileSync, writeFileSync } from 'node:fs';
const { v, f, j } = JSON.parse(readFileSync('studies/palm.json', 'utf8'));
const { cos, sin, hypot, max, min, abs } = Math;
const sub = (a, b) => a.map((n, i) => n - b[i]);
const add = (a, b) => a.map((n, i) => n + b[i]);
const mul = (a, s) => a.map((n) => n * s);
const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0);
const unit = (a) => mul(a, 1 / (hypot(...a) || 1));
const cross = ([a, b, c], [d, e, g]) => [b * g - c * e, c * d - a * g, a * e - b * d];
const clamp = (x) => min(1, max(0, x));
const rotate = ([x, y, z], a, b, c) => {
  [y, z] = [y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)];
  [x, z] = [x * cos(b) + z * sin(b), z * cos(b) - x * sin(b)];
  return [x * cos(c) - y * sin(c), y * cos(c) + x * sin(c), z];
};
const local = ([x, y, z]) => [x, -y, -z];
const digits = Array.from({ length: 5 }, (_, i) =>
  [1, 2, 3, 4].map((n) => local(j['finger-' + (i + 1) + '-' + n])),
);
function nearest(point) {
  let best = Infinity,
    digit = 0;
  for (const [d, chain] of digits.entries()) {
    for (let i = 0; i < 3; i++) {
      const a = chain[i],
        axis = sub(chain[i + 1], a);
      const along = clamp(dot(sub(point, a), axis) / dot(axis, axis));
      const distance = hypot(...sub(point, add(a, mul(axis, along))));
      if (distance < best) {
        best = distance;
        digit = d;
      }
    }
  }
  return digit;
}

function pose(point, state) {
  const digit = nearest(point);
  const thumb = digit === 0;
  const joint = digits[digit];
  let p = point;
  for (let i = 2; i >= 0; i--) {
    const axis = unit(sub(joint[i + 1], joint[i]));
    const distance = dot(sub(point, joint[i]), axis);
    const w = clamp((distance + 0.069) / 0.14);
    const bend =
      w *
      ([0.19, 0.1, 0.045][i] + (state === 1 ? 0.58 : 1) * abs(state) * [0.115, 0.151, 0.076][i]) *
      (0.76 + 0.032 * digit);
    const spread =
      i === 0
        ? w * (thumb ? 0.785 + Math.abs(state) * 0.082 : [0, -0.048, 0.016, 0.023, -0.105][digit])
        : 0;
    p = add(joint[i], rotate(sub(p, joint[i]), thumb ? -bend : 0, thumb ? 0.1 * w : bend, spread));
  }
  const pivot = clamp((0.36 - point[0]) / 0.49);
  p = rotate(p, 0, 0, (-0.05 * abs(state) + min(0, state) * 0.032) * pivot);
  // Oblique palm view. Leave air around both the thumb and the index.
  const [x, y, z] = rotate(p, 0.66, 0.23, 0.303);
  const scale = 346 / (1 - z * 0.05);
  return [613 + x * scale, 480 + y * scale + abs(state) * 8 * pivot, z * scale];
}
function mesh(state) {
  const coords = v.map((p) => pose(local(p), state));
  const normals = coords.map(() => [0, 0, 0]);
  for (const quad of f) {
    const [a, b, c, d] = quad.map((i) => coords[i]);
    const normal = unit(cross(sub(c, a), sub(d, b)));
    for (const idx of quad) normals[idx] = add(normals[idx], normal);
  }
  return coords.map((p, i) => [...p, ...unit(normals[i])]);
}
const rest = mesh(0),
  start = mesh(-1),
  end = mesh(1);
const quads = f.filter((face) =>
  face.some((i) => max(start[i][5], rest[i][5], end[i][5]) > -0.1 && rest[i][0] < 837),
);
const ids = [...new Set(quads.flat())];
const index = new Map(ids.map((idx, i) => [idx, i]));
const data = Buffer.alloc(4 + ids.length * 10 + quads.length * 8);
data.writeUInt16LE(ids.length);
data.writeUInt16LE(quads.length, 2);
let offset = 4;
for (const i of ids) {
  const [x, y, z, nx, ny, nz] = rest[i];
  const l = unit(sub([319, 92, 66], [x, y, z]));
  const direct = max(0, dot([nx, ny, nz], l));
  const rim = (1 - max(0, nz)) ** 2;
  const fade = 1 - clamp((x - 560) / 265);
  const exposure = clamp(
    (0.18 + 0.93 * direct + 0.47 * rim - 0.14 * ny) * fade * clamp((nz + 0.11) * 7),
  );
  const warmth = clamp(1.49 - hypot(342 - x, 96 - y) / 307) * (0.71 + direct);
  data.writeInt16LE(Math.round(x * 16), offset);
  data.writeInt16LE(Math.round(y * 16), offset + 2);
  for (const [d, value] of [
    start[i][0] - x,
    start[i][1] - y,
    end[i][0] - x,
    end[i][1] - y,
  ].entries()) {
    data.writeInt8(max(-127, min(127, Math.round(value * 1.5))), offset + 4 + d);
  }
  data[offset + 8] = Math.round(255 * exposure);
  data[offset + 9] = Math.round(255 * clamp(warmth));
  offset += 10;
}
for (const quad of quads)
  for (const i of quad) {
    data.writeUInt16LE(index.get(i), offset);
    offset += 2;
  }
writeFileSync('src/scripts/gesture.bin', data);
console.log('Baked', ids.length, 'vertices,', quads.length, 'faces and two poses');
