// Four projections of a single field. Coordinates are illustrative, with no live inputs.
// The static plates use exactly this renderer. Only the transition between poses is sampled.
const { sin, cos, PI, exp } = Math;
const tau = 2 * PI;
const sq = (a: number) => a * a;
type Point = [number, number, number];
function sample(mode: number, u: number, v: number): Point {
  const a = tau * u;
  const x = u - 0.5,
    y = v - 0.5;
  switch (mode) {
    case -1: {
      // A projection of the optical rosette, just before it opens into the terrain.
      const b = v * tau,
        r = 145 + 68 * cos(a);
      const theta = b + 0.41 * sin(a);
      return [
        300 + r * cos(theta),
        250 + r * sin(theta),
        0.38 + 0.26 * cos(a - 0.8) + 0.08 * sin(9 * b),
      ];
    }
    case 0: {
      // A ridge hides routes through an exposure surface.
      const hill = (cx: number, cy: number, s: number) => exp(-(sq(u - cx) + sq(v - cy)) * s);
      const h =
        hill(0.27, 0.23, 28) * 156 +
        hill(0.73, 0.31, 50) * 99 +
        hill(0.35, 0.74, 50) * 63 +
        hill(0.84, 0.84, 38) * 48;
      const z =
        h * (1 + 0.06 * sin(u * 42 + 2 * sin(v * 12)) * cos(v * 33)) +
        12 * sin(12 * u + 4 * v) * cos(v * 14);
      return [
        300 + (x - y) * 252,
        278 + (x + y) * 135 - z,
        0.19 + 0.45 * v + z * 0.004 + sin(u * 13 + v * 5) * 0.1,
      ];
    }
    case 1: {
      // Related but separate volumes, one protected and one decoy.
      const small = v > 0.648;
      const t = small ? (v - 0.65) / 0.35 : v / 0.65;
      const f = small ? 0.54 : 1;
      const b = Math.max(0, t) * PI * 0.5;
      const r = 175 * cos(b) * f;
      return [
        (small ? 446 : 225) + r * cos(a),
        (small ? 326 : 259) + r * 0.46 * sin(a) - 172 * f * sin(b),
        0.19 + 0.65 * sq(sin(2 * b)) + 0.23 * sin(a) + 0.16 * cos(4 * a),
      ];
    }
    case 2: {
      // The request and its destination occupy different permission planes.
      const row = Math.min(2, Math.floor(v * 3));
      const w = v * 3 - row - 0.5;
      const gate = 1 - exp(-38 * (sq(x) + sq(w)));
      const depth = [29, 0, -29][row];
      return [
        300 + 218 * (x - w),
        250 + (row - 1) * 127 + (x + w) * 98 + depth * (1 - gate),
        (0.76 - 0.38 * w + 0.14 * sin(8 * x + 2 * w)) * gate,
      ];
    }
    default: {
      // A continuous path twists in depth around a gap.
      const b = tau * v + 3 * a;
      const r = 179 + 66 * cos(b) * (0.7 + 0.3 * cos(2 * a));
      const px = r * cos(a),
        py = 0.57 * r * sin(a) + 68 * cos(2 * a + 0.5) + 50 * sin(b);
      return [
        300 + px * 0.94 + py * 0.342,
        254 - px * 0.342 + py * 0.94,
        0.32 + 0.42 * sq(cos(b - 0.6)) + 0.28 * cos(a - 1.4),
      ];
    }
  }
}
const signal = '#ff5427';
const traces = [
  [
    [0.02, 0.87],
    [0.18, 0.67],
    [0.32, 0.62],
    [0.45, 0.44],
    [0.53, 0.44],
    [0.7, 0.51],
    [0.86, 0.38],
    [0.98, 0.22],
  ],
  [
    [0.05, 0.1],
    [0.17, 0.2],
    [0.26, 0.4],
    [0.4, 0.5],
    [0.53, 0.48],
    [0.65, 0.68],
    [0.8, 0.79],
    [0.95, 0.9],
  ],
  [
    [0.17, 0.2],
    [0.32, 0.38],
    [0.5, 0.5],
    [0.5, 0.5],
    [0.5, 0.5],
    [0.5, 0.5],
    [0.65, 0.53],
    [0.8, 0.72],
  ],
  [
    [0, 0],
    [0.16, 0],
    [0.3, 0],
    [0.43, 0],
    [0.57, 0],
    [0.71, 0],
    [0.86, 0],
    [1, 0],
  ],
];
function route(index: number, t: number) {
  if (index === -1) return sample(-1, 0.19, t);
  const s = t * 7,
    k = Math.min(6, Math.floor(s)),
    points = traces[index];
  const mix = (a: number, b: number) => a + (b - a) * (s - k);
  const u = mix(points[k][0], points[k + 1][0]),
    v = mix(points[k][1], points[k + 1][1]);
  if (index === 1) {
    return [55 + 391 * t, 249 - 155 * sin(PI * t) + 78 * t + 40 * sin(t * tau)];
  }
  if (index === 2) {
    return [300 + 218 * (u - v), 250 + (3.5 - s) * 41 + (u + v - 1) * 98];
  }
  return sample(index, u, v);
}
export function field(canvas: HTMLCanvasElement, width: number, marker?: HTMLElement) {
  const ctx = canvas.getContext('2d')!;
  const ratio = width / 600;
  canvas.width = width;
  canvas.height = Math.round((width * 5) / 6);
  ctx.scale(ratio, ratio);
  const rows = width < 800 ? 78 : width < 1100 ? 88 : 108,
    cols = rows * 2;
  const frames = new Map<number, Float32Array>();
  function pose(which: number) {
    if (!frames.has(which)) {
      const coords = new Float32Array(rows * cols * 3);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          coords.set(sample(which, i / (cols - 1), j / rows), (j * cols + i) * 3);
        }
      frames.set(which, coords);
    }
    return frames.get(which)!;
  }
  const blend = new Float32Array(rows * cols * 3);
  // Rasterize subpixel points into a reusable alpha plane. This replaces tens of
  // thousands of state changes and draw calls per frame with one upload.
  const points = ctx.createImageData(canvas.width, canvas.height);
  const pixels = points.data;
  const packed = new Uint32Array(pixels.buffer);
  function plot() {
    packed.fill(0);
    for (let k = 0; k < blend.length; k += 3) {
      const z = blend[k + 2];
      if (z < 0.08) continue;
      const size = (0.52 + 0.92 * z) * ratio;
      const x = ratio * blend[k] - size * 0.5,
        y = ratio * blend[k + 1] - size * 0.5;
      const right = x + size,
        bottom = y + size;
      if (x < 0 || y < 0 || right >= width || bottom >= points.height) continue;
      const alpha = Math.min(1, z * 0.77);
      for (let j = y | 0; j < bottom; j++) {
        const weight = alpha * (Math.min(j + 1, bottom) - Math.max(j, y));
        for (let i = x | 0; i < right; i++) {
          const n = (j * width + i) * 4;
          pixels[n] = pixels[n + 1] = pixels[n + 2] = 255;
          pixels[n + 3] +=
            weight * (Math.min(i + 1, right) - Math.max(i, x)) * (255 - pixels[n + 3]);
        }
      }
    }
    ctx.putImageData(points, 0, 0);
  }

  // As the cursor follows a stationary trace, only its compositor transform
  // changes. The same renderer can still bake the marker into a static plate.
  let previous = NaN;
  function render(position: number, travel = 1) {
    const index = Math.floor(position),
      next = Math.min(3, index + 1);
    const t = position - index;
    const point = (u: number) => {
      const p = route(index, u),
        q = route(next, u);
      return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    };
    const [x, y] = point(travel);
    if (marker) {
      // The marker diameter spans 28 units of the 600 × 500 view.
      marker.style.transform = `translate(${(x / 28 - 0.5) * 100}%, ${(y / 28 - 0.5) * 100}%)`;
      if (position === previous) return;
      previous = position;
    }
    const from = pose(index),
      to = t ? pose(next) : from;
    for (let k = 0; k < blend.length; k++) blend[k] = from[k] + (to[k] - from[k]) * t;
    plot();
    ctx.lineWidth = 0.72;
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.17;
    ctx.setLineDash([1, 6]);
    ctx.beginPath();
    ctx.moveTo(8, 250);
    ctx.lineTo(592, 250);
    ctx.moveTo(300, 6);
    ctx.lineTo(300, 494);
    ctx.stroke();
    ctx.setLineDash([]);
    // Cross-sections become strands when the same field folds into a loop.
    for (let row = 0; row < rows; row++) {
      ctx.beginPath();
      const offset = row * cols * 3;
      for (let i = 0; i < cols; i += 2) {
        const k = offset + i * 3;
        ctx.lineTo(blend[k], blend[k + 1]);
      }
      ctx.globalAlpha = row % 9 === 0 ? 0.42 : 0.145;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = signal;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    for (let i = 0; i <= 168; i++) {
      const p = point(i / 168);
      ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
    for (let i = 0; i <= 7; i++) {
      const [x, y] = point(i / 7);
      ctx.beginPath();
      ctx.arc(x, y, i % 2 ? 3 : 4, 0, tau);
      ctx.fillStyle = '#0a0a0a';
      ctx.fill();
      ctx.strokeStyle = signal;
      ctx.lineWidth = 1.7;
      ctx.stroke();
      if (i === 0 || i === 7) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, tau);
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }
    if (marker) return;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, tau);
    ctx.fill();
    ctx.strokeStyle = signal;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, tau);
    ctx.stroke();
  }
  return {
    render,
    dispose() {
      frames.clear();
      canvas.width = canvas.height = 0;
    },
  };
}
