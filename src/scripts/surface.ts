// The drawing and the pointing surface use the same physical coordinates.
// Radius of the assembled shell is 1, centered on the backing square.
const radius = 0.335;

export function layerAt(point: Pick<MouseEvent, 'clientX' | 'clientY'>, bounds: DOMRect) {
  const u = (point.clientX - bounds.left - bounds.width / 2) / (bounds.width * radius);
  const v = (point.clientY - bounds.top - bounds.height / 2) / (bounds.height * radius);
  // The outer shell surrounds three radial bands. A tap and a rotation use
  // the same axis, so the map remains stable after direct manipulation.
  const r = Math.hypot((u + 0.02) / 0.96, v);
  return r < 0.24 ? 0 : r < 0.54 ? 1 : r < 0.78 ? 2 : r < 1.12 ? 3 : -1;
}
// Fixed material coordinates. Every sample keeps its identity through a cut,
// rotation and reversal. The image and WebGL study use the same 3D scene.
const { sin, cos, sqrt, abs, max, min, PI } = Math;
const tau = 2 * PI;
export function material(count: number) {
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
  // Broken fine crests wrap a porous second surface. At full aperture the
  // illuminated rim is made of the same grains that covered the front.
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
  // One connected volume. Material coordinates are polar about the inspection
  // axis. Both paths leave one source and arrive at a paired reference arc.
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < rows; i++) {
      const t = (i + 0.5) / rows;
      const strand = i % 8;
      const lane = strand % 2 === 0 ? 1 : -1;
      const group = Math.floor(strand / 2);
      const phase = (group * tau) / 4;
      const q = random();
      let a = phase,
        r = 0,
        z = 0;
      if (j === 0) {
        // A single event, with the near face lit more strongly.
        const elevation = 2 * t - 1;
        a = i * 2.39996323;
        r = 0.194 * Math.sqrt(1 - elevation * elevation) * (0.9 + 0.1 * q);
        z = 0.22 * elevation;
      } else if (j === 1) {
        // A fork travels at different depths. The two possible readings
        // remain distinguishable even when one of them is selected.
        a +=
          0.83 * t + lane * (t > 0.3 ? 0.53 * Math.pow(t - 0.3, 0.87) : 0.028) + 0.15 * (q - 0.5);
        r = 0.152 + 0.448 * t;
        z = 0.18 * lane * sin(PI * t) + 0.09 * cos(phase * 2);
      } else if (j === 2) {
        // Each pair must line up with the end of its corresponding fork.
        const arc = 0.61 * (2 * t - 1);
        a += 0.83 + arc;
        r = 0.643 + 0.053 * lane - 0.021 * cos(PI * t * 2);
        z = 0.19 * sin(phase + 2 * t) + 0.085 * lane;
      } else {
        // The stopping edge and the short radials connecting it to each arc.
        a += 0.83 + (i % 5 ? 0.725 * (2 * t - 1) : 0.39 * lane);
        r = i % 5 ? 0.854 + 0.019 * lane : 0.656 + 0.196 * t;
        z = 0.084 * cos(a * 2);
      }
      const noise = (random() - 0.5) * (j === 2 ? 0.067 : 0.035);
      add(
        (r + noise) * cos(a),
        (r + noise) * sin(a),
        z + noise,
        0.38 + 0.35 * q,
        0.53 + 0.39 * q,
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
    // The front recedes towards the rim as the shaft turns towards us.
    // Its azimuth follows the user's gesture even at full aperture.
    const yaw = angle + (cut - angle) * opening;
    const ca = cos(yaw),
      sa = sin(yaw);
    const roll = angle - yaw;
    const cr = cos(roll),
      sr = sin(roll);
    const ct = cos(tilt),
      st = sin(tilt);
    const u = (mx * 0.37) / radius,
      v = (my * 0.37) / radius;
    const shellFocus = max(0, layer - 2);
    for (let i = 0; i < shell * 6; i += 6) {
      const x = points[i] * ca + points[i + 2] * sa;
      const z0 = points[i + 2] * ca - points[i] * sa;
      const y = points[i + 1] * ct - z0 * st;
      const z = points[i + 1] * st + z0 * ct;
      const rx = x * cr - y * sr,
        ry = x * sr + y * cr;
      const d = sqrt(x * x + y * y);
      const bulge =
        max(0, 0.87 + 0.063 * x + 0.07 * points[i + 5] - d) * min(1, max(0, z * 4 + 0.4));
      const scatter = points[i + 5] * pulse;
      const s =
        0.99 +
        0.128 * z * (1 - opening) +
        0.23 * scatter +
        opening * (0.048 + bulge / max(0.03, d));
      let px = s * rx,
        py = s * ry;
      const distance = (px - u) * (px - u) + (py - v) * (py - v);
      const impulse = force * max(0, 1 - 10 * distance);
      px += (px - u) * impulse;
      py += (py - v) * impulse;
      const rim = max(0, 1 - 2.6 * abs(z + 0.12));
      const key = max(0, 0.12 - 0.48 * rx - 0.82 * ry + 0.42 * z);
      const exposure =
        points[i + 4] * (0.14 + 1.31 * rim * rim + 0.91 * key + 0.18 * max(0, z) + 0.63 * impulse);
      // Leave a dim rear wall. Directional lighting picks out the thickness
      // of the lip instead of a flat outline around the central plane.
      const visibility = max(0, min(1, (d - 0.68) * 5 + z * 2));
      const lit = 1 + opening * ((0.53 + 0.43 * shellFocus) * visibility - 0.88);
      output[n++] = half + unit * px;
      output[n++] = half + unit * py;
      output[n++] = grain * points[i + 3] * (1 + 0.43 * z + 0.23 * rim) * (1 - 0.25 * opening);
      output[n++] = (opening > 0.76 && layer < 2.5 && z > 0.52 ? -1 : 1) * min(1, exposure * lit);
    }
    if (opening > 0.015) {
      const bearing = angle - 0.71;
      const oblique = 0.28 + tilt * 0.5;
      const cx = cos(oblique),
        sx = sin(oblique);
      const c = cos(bearing),
        s = sin(bearing);
      const sweep = 1.32 * progress - 0.16;
      for (let j = 0; j < 4; j++) {
        const focus = max(0, 1 - abs(j - layer));
        const spread = opening * (0.97 + 0.046 * focus);
        for (let i = (shell + j * rows) * 6, end = i + rows * 6; i < end; i += 6) {
          const x = points[i] * c - points[i + 1] * s;
          const y = points[i + 1] * c + points[i] * s;
          const z = points[i + 2];
          const wave = max(0, 1 - 5 * abs(points[i + 5] - sweep)) * focus;
          const zoom = spread * (1 + 0.18 * z + 0.05 * wave);
          const energy =
            (0.78 + 0.6 * focus + wave) *
            points[i + 4] *
            (0.87 + 1.66 * z - 0.26 * y - 0.12 * x) *
            opening;
          output[n++] = half + unit * ((x * cx - z * sx) * zoom - 0.02 * opening);
          output[n++] = half + unit * (y * ct - z * st) * zoom;
          output[n++] = grain * points[i + 3] * (1.03 + 0.25 * focus + 0.84 * z + 0.42 * wave);
          output[n++] = (focus > 0.5 ? 1 : -1) * min(1, energy);
        }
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
