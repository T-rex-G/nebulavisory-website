// The drawing and the pointing surface use the same physical coordinates.
// Radius of the assembled shell is 1, centered on the backing square.
const radius = 0.335;
const step = 0.5;
export function layerAt(point: Pick<MouseEvent, 'clientX' | 'clientY'>, bounds: DOMRect) {
  const u = (point.clientX - bounds.left - bounds.width / 2) / (bounds.width * radius);
  const v = (point.clientY - bounds.top - bounds.height / 2) / (bounds.height * radius);
  const row = Math.max(0, Math.min(3, Math.round(v / step + 1.5)));
  return Math.abs(u) < 0.59 && Math.abs(v) < 1.095 ? row : -1;
}

// Fixed material coordinates. Every sample keeps its identity through a cut,
// rotation and reversal. The image and WebGL study use the same 3D scene.
const { sin, cos, sqrt, abs, max, min, PI } = Math;
const tau = 2 * PI;
function material(count: number) {
  let seed = 2077;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const shell = count * 3,
    rows = count >> 1;
  const points = new Float32Array((shell + 4 * rows) * 6);
  let index = 0;
  function add(x: number, y: number, z: number, width: number, light: number, t: number) {
    points[index++] = x;
    points[index++] = y;
    points[index++] = z;
    points[index++] = width;
    points[index++] = light;
    points[index++] = t;
  }
  // Broken fine crests wrap a porous second surface. The cut exposes the
  // darker lining, including grains behind the silhouette of each lip.
  for (let i = 0; i < shell; i++) {
    const y = 1 - (2 * (i + random())) / shell;
    const phi = i * 2.39996323 + (random() - 0.5) * 0.035;
    const r = sqrt(1 - y * y),
      x = r * cos(phi),
      z = r * sin(phi);
    const ridge = 0.5 + 0.5 * sin(y * 15 + 4 * sin(z * 3 + x * 1.5) + 2 * cos(4 * x - y * 3));
    const depth =
      0.964 + 0.019 * ridge + 0.031 * random() - (random() < 0.16 ? 0.18 * random() : 0);
    const dust = random() ** 4;
    add(
      depth * x,
      depth * y,
      depth * z,
      0.54 + 0.83 * dust,
      (0.36 + 0.58 * random() + 0.38 * dust) * (0.68 + 0.72 * ridge ** 5),
      random() ** 5,
    );
  }
  // Four sections of a single luminous column. Local y=±.25 meets
  // the adjacent inlet/outlet. All geometry is generated once, in 3D.
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < rows; i++) {
      const t = (i + 0.5) / rows,
        a = t * tau;
      const q = random();
      let phase = 0,
        width = 0;
      if (j === 0) {
        // A crown of sampling fibres gathered to a common focus.
        phase = ((i % 29) / 29) * tau + 0.9 * t;
        width =
          0.38 * Math.pow(1 - t, 0.65) * (0.82 + 0.28 * sin(t * PI)) * (1 + 0.13 * sin(phase * 6));
      } else if (j === 1) {
        // Two diverging, helically wound interpretations of one input.
        phase = (i % 2) * PI + 2.52 * t + 0.58 * (random() - 0.5);
        width = 0.37 * sin(t * PI) * (0.87 + 0.2 * q);
      } else if (j === 2) {
        // Independent, concentric reference planes, in registration on one axis.
        phase = a * 49;
        width = 0.41 * sin(PI * t) ** 0.3 * (0.35 + 0.65 * abs(cos(PI * t * 2)));
      } else {
        // A diaphragm with one narrow exit.
        phase = ((i % 39) * tau) / 39 - 0.6 * t;
        width = 0.38 * sin(PI * t) ** 0.68 * (1.1 - t) + 0.045;
      }
      let y = (t - 0.5) * step;
      if (j === 2) y *= 0.83;
      if (i % 26 === 0) {
        width = 0.018 * q;
        y = (t - 0.5) * step;
      }
      const noise = (random() - 0.5) * 0.026;
      add(
        (width + noise) * cos(phase),
        y + noise,
        (width + noise) * sin(phase),
        0.38 + 0.32 * q,
        0.49 + 0.42 * q,
        t,
      );
    }
  return { points, shell, rows };
}

// Project into a reusable four-float stream (pixel x/y, diameter, signed
// exposure). Positive exposure is copper, negative is neutral silver.
export function projection(size: number, count: number) {
  const { points, shell, rows } = material(count);
  const output = new Float32Array((points.length / 6) * 4);
  const unit = size * radius,
    half = size / 2,
    grain = (unit / sqrt(shell)) * 2.65;
  function pose(
    angle: number,
    opening: number,
    tilt: number,
    layer = 0,
    pulse = 0,
    mx = 0,
    my = 0,
    force = 0,
    progress = 1,
    cut = 0,
  ) {
    let n = 0;
    // Lock the seam before separation. User turns are now about its
    // normal. Restore the horizontal axis only when the lips meet.
    const yaw = angle + (cut - angle) * min(1, opening * 12);
    const ca = cos(yaw),
      sa = sin(yaw);
    const roll = angle - yaw;
    const cr = cos(roll),
      sr = sin(roll);
    const bend = 0.31 * opening,
      cb = cos(bend),
      sb = sin(bend);
    const ct = cos(tilt),
      st = sin(tilt);
    const k = 1 - 0.38 * opening;
    const u = (mx * 0.37) / radius,
      v = (my * 0.37) / radius;
    for (let i = 0; i < shell * 6; i += 6) {
      const x = points[i] * ca + points[i + 2] * sa;
      const z0 = points[i + 2] * ca - points[i] * sa;
      const y = points[i + 1] * ct - z0 * st;
      const z = points[i + 1] * st + z0 * ct;
      const side = x < 0 ? -1 : 1;
      const ry = y * cr - z * sr,
        rz = z * cr + y * sr;
      const dx = x * cb + side * rz * sb,
        dz = rz * cb - side * x * sb;
      const scatter = points[i + 5] * pulse;
      const s = k * (0.99 + 0.128 * dz + 0.23 * scatter);
      let px = s * dx + opening * 0.79 * side,
        py = s * ry;
      const distance = (px - u) * (px - u) + (py - v) * (py - v);
      const impulse = force * max(0, 1 - 10 * distance);
      px += (px - u) * impulse;
      py += (py - v) * impulse;
      const rim = max(0, 1 - 2.6 * abs(dz + 0.12));
      const key = max(0, 0.12 - 0.48 * dx - 0.82 * ry + 0.42 * dz);
      const lip = max(0, 1 - abs(x) * 18) * opening;
      const front = max(0, dz);
      const exposure =
        points[i + 4] *
        (0.14 + 1.31 * rim * rim + 0.91 * key + 0.18 * front + 2.5 * lip + 0.63 * impulse);
      output[n++] = half + unit * px;
      output[n++] = half + unit * py;
      output[n++] =
        grain * points[i + 3] * (1 + 0.43 * dz + 0.23 * rim + 0.35 * lip) * (1 - 0.26 * opening);
      output[n++] = min(1, exposure * (1 - 0.13 * opening));
    }
    if (opening > 0.015)
      for (let j = 0; j < 4; j++) {
        const focus = max(0, 1 - abs(j - layer));
        const bearing = angle * (1 - 0.14 * j) + j * 1.9;
        const c = cos(bearing),
          s = sin(bearing);
        const spread = opening * (0.82 + 0.27 * focus);
        const center = (j - 1.5) * step;
        for (let i = (shell + j * rows) * 6, end = i + rows * 6; i < end; i += 6) {
          const x = points[i] * c + points[i + 2] * s;
          const z = points[i + 2] * c - points[i] * s;
          const wave = max(0, 1 - 5 * abs(points[i + 5] - 1.32 * progress + 0.16)) * focus;
          const zoom = spread * (1 + 0.25 * z + 0.15 * wave);
          const energy = (0.72 + 0.74 * focus + wave) * points[i + 4] * (0.84 + 1.52 * z) * opening;
          output[n++] = half + unit * x * zoom;
          output[n++] =
            half + unit * (opening * (points[i + 1] + center) + (0.24 - tilt * 0.3) * z * zoom);
          output[n++] = grain * points[i + 3] * (0.97 + 0.33 * focus + 0.48 * z + 0.4 * wave);
          output[n++] = (focus > 0.5 ? 1 : -1) * min(1, energy);
        }
      }
    return n;
  }
  return { pose, output };
}

// Round grains with soft shoulders. Quantise the footprint and centre to
// quarter-pixels once instead of submitting thousands of paths per frame.
function stamps(stride: number) {
  return Array.from({ length: 128 }, (_, key) => {
    const d = 2 + (key >> 4);
    const x = (key & 3) * 0.25 + 0.125,
      y = ((key >> 2) & 3) * 0.25 + 0.125;
    const dots: number[] = [];
    for (let j = -5; j <= 5; j++)
      for (let i = -5; i <= 5; i++) {
        const f = 1 - (4 * ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2)) / (d * d);
        if (f > 0) dots.push(j * stride + i, f * (1.5 - 0.5 * f));
      }
    return Float32Array.from(dots);
  });
}

export function palette() {
  const colors = new Uint8ClampedArray(512 * 4);
  for (let i = 0; i < 512; i++) {
    const v = (i & 255) / 255;
    const metal = i >= 256;
    colors[i * 4] = metal ? 194 + 61 * v : 155 + v * 256;
    colors[i * 4 + 1] = metal ? 188 + 67 * v : 33 + 95 * v + 132 * v ** 4;
    colors[i * 4 + 2] = metal ? 181 + 74 * v : 5 + 35 * v + 194 * v ** 5;
    colors[i * 4 + 3] = min(255, 600 * v);
  }
  return colors;
}

export function surface(canvas: HTMLCanvasElement, count: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const size = canvas.width;
  const { pose, output } = projection(size, count);
  const image = ctx.createImageData(size, size);
  const pixels = new Uint32Array(image.data.buffer);
  const light = new Uint8Array(size * size);
  const lookup = new Uint32Array(palette().buffer),
    atlas = stamps(size);
  return (
    angle: number,
    opening: number,
    tilt: number,
    layer = 0,
    pulse = 0,
    mx = 0,
    my = 0,
    force = 0,
    progress = 1,
    cut = 0,
  ) => {
    light.fill(0);
    pixels.fill(0);
    const n = pose(angle, opening, tilt, layer, pulse, mx, my, force, progress, cut);
    for (let i = 0; i < n; i += 4) {
      const x = (output[i] * 4) | 0,
        y = (output[i + 1] * 4) | 0;
      if (x < 24 || x >= 4 * size - 24 || y < 24 || y >= 4 * size - 24) continue;
      const key = (min(9, max(2, (output[i + 2] + 0.5) | 0)) - 2) * 16 + (y & 3) * 4 + (x & 3);
      const brush = atlas[key],
        center = (x >> 2) + size * (y >> 2);
      const value = output[i + 3],
        energy = 255 * abs(value),
        tone = value < 0 ? 256 : 0;
      for (let k = 0; k < brush.length; k += 2) {
        const index = center + brush[k];
        const f = (energy * brush[k + 1]) | 0;
        if (f > light[index]) {
          light[index] = f;
          pixels[index] = lookup[f + tone];
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  };
}
