import mesh from './gesture.bin?url&inline';

// Sample each projected face once. Lighting, warm reflection and joint offsets
// use the same barycentric weights so every point stays attached to the surface.
function samples() {
  const bytes = Uint8Array.from(atob(mesh.split(',')[1]), (c) => c.charCodeAt(0));
  const data = new DataView(bytes.buffer);
  const count = data.getUint16(0, true);
  const cloud: number[] = [];
  const vertices = Array.from({ length: count }, (_, n) => {
    const i = 4 + 10 * n;
    return [
      data.getInt16(i, true) / 16,
      data.getInt16(i + 2, true) / 16,
      ...[4, 5, 6, 7].map((k) => data.getInt8(i + k) / 1.5),
      data.getUint8(i + 8) / 255,
      data.getUint8(i + 9) / 255,
    ];
  });
  let seed = 257;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 4 + 10 * count; i < bytes.length; i += 8) {
    const face = (k: number) => vertices[data.getUint16(i + 2 * k, true)];
    for (const [a, b, c] of [
      [face(0), face(1), face(2)],
      [face(0), face(2), face(3)],
    ]) {
      const size = ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * 0.5;
      if (size <= 0) continue;
      const n = Math.ceil(size / 3.0);
      const phase = random();
      for (let k = 0; k < n; k++) {
        const r = Math.sqrt((k + 0.5) / n);
        const t = (phase + 0.61803398875 * k) % 1;
        const at = (j: number) => a[j] * (1 - r) + b[j] * r * (1 - t) + c[j] * t * r;
        const x = at(0),
          y = at(1);
        const alpha = at(6) * (0.46 + random() * 0.92);
        const warm = at(7);
        const disperse = Math.max(0, x - 535) / 255;
        const jitter =
          random() < 0.018 + disperse * 0.38 ? 20 + 100 * disperse : 0.65 + disperse * 3;
        const scatter = () => jitter * (random() + random() - 1);
        cloud.push(
          x + scatter(),
          y + scatter(),
          at(2),
          at(3),
          at(4),
          at(5),
          255 * alpha,
          (245 - 143 * warm) * alpha,
          (240 - 210 * warm) * alpha,
        );
      }
    }
  }
  return new Float32Array(cloud);
}

// Add antialiased dots to one reusable buffer. Precompute a small Gaussian
// footprint for each fractional offset so slow finger movement stays smooth.
export function palm(canvas: HTMLCanvasElement, width: number) {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return;
  canvas.width = width;
  canvas.height = (width * 2) / 3;
  const image = context.createImageData(width, canvas.height);
  const pixels = image.data;
  const view = new Uint32Array(pixels.buffer);
  const scale = width / 900;
  const cloud = samples();
  const offsets: Int32Array = new Int32Array(9);
  const kernels = new Float32Array(256 * 9);
  for (let k = 0; k < 9; k++) {
    const x = (k % 3) - 1,
      y = Math.floor(k / 3) - 1;
    offsets[k] = 4 * (y * width + x);
    for (let i = 0; i < 256; i++) {
      const dx = x + 0.5 - (i % 16) / 16;
      const dy = y + 0.5 - Math.floor(i / 16) / 16;
      kernels[i * 9 + k] = 1.36 * Math.exp(-(dx * dx + dy * dy) / (0.31 + 0.54 * scale * scale));
    }
  }
  let lastPose = NaN;
  return (pose: number) => {
    if (lastPose === pose) return;
    lastPose = pose;
    view.fill(0xff000000);
    const dx = pose < 0 ? 2 : 4,
      a = Math.abs(pose);
    for (let i = 0; i < cloud.length; i += 9) {
      const x = (cloud[i] + a * cloud[i + dx]) * scale;
      const y = (cloud[i + 1] + a * cloud[i + dx + 1]) * scale;
      if (x < 1 || x >= width - 1 || y < 1 || y >= image.height - 1) continue;
      const pixel = 4 * (Math.floor(y) * width + Math.floor(x));
      const key = 9 * ((Math.floor(x * 16) & 15) + 16 * (Math.floor(y * 16) & 15));
      const r = cloud[i + 6],
        g = cloud[i + 7],
        b = cloud[i + 8];
      for (let j = 0; j < 9; j++) {
        const w = kernels[key + j];
        const p = pixel + offsets[j];
        pixels[p] += r * w;
        pixels[p + 1] += g * w;
        pixels[p + 2] += b * w;
      }
    }
    context.putImageData(image, 0, 0);
  };
}
