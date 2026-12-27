// Horizon. A cutaway volume with independently illuminated strands.
// All samples are generated once per quality tier and backing size.
const { sin, cos, PI, abs, min, max, sqrt } = Math,
  tau = 2 * PI;
const clamp = (v: number, a = 0, b = 1) => max(a, min(b, v));

function material(factor: number) {
  let seed = 482;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  // Six channels per grain. At most 39,110 shell samples plus the 71 inner curves.
  const capacity = 39110 + 71 * 470;
  const points = new Float32Array(6 * (Math.ceil(capacity * factor) + 100));
  let n = 0;
  function add(x: number, y: number, z: number, size: number, light: number, region: number) {
    points[n++] = x;
    points[n++] = y;
    points[n++] = z;
    points[n++] = size;
    points[n++] = light;
    points[n++] = region;
  }
  // Density bands travel around the envelope and turn toward the illuminated lip.
  for (let i = 0; i < 22500 * factor; i++) {
    const a = rand() * tau,
      ax = 2 * rand() - 1,
      s = sqrt(1 - ax * ax);
    const curl = a + 1.7 * ax + 0.28 * sin(3 * a + ax);
    const crease = sin(22 * ax + 5 * sin(curl * 3) + 0.9 * sin(7 * a));
    const vein = cos(15 * ax + 7 * curl + 1.1 * sin(8 * a));
    const ridge = clamp(0.52 + 0.32 * crease + 0.28 * vein);
    const depth =
      0.958 + 0.032 * ridge + 0.026 * rand() - 0.123 * rand() ** 10 + 0.11 * rand() ** 83;
    const star = rand() ** 13;
    add(
      ax * depth,
      s * cos(a) * depth,
      s * sin(a) * depth,
      0.46 + 0.58 * rand() + star,
      0.14 + 0.19 * rand() + 0.41 * ridge ** 2 + 0.55 * star,
      4,
    );
  }
  // Fine ridges across a continuous undulating surface.
  for (let j = 0; j < 19; j++) {
    const lat = (j - 9) / 10;
    for (let i = 0; i < 630 * factor; i++) {
      const a = tau * rand(),
        x = lat + 0.072 * cos(3 * a + lat * 5) + 0.027 * sin(5 * a - lat) + 0.027 * rand();
      const r = sqrt(max(0, 1 - x * x));
      add(x, r * cos(a), r * sin(a), 0.52 + 0.36 * rand(), 0.74 + 0.51 * rand(), 4);
    }
  }
  for (const side of [-1, 1])
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 580 * factor; i++) {
        const a = (tau * i) / (580 * factor),
          r = 1 - j * 0.026;
        if (j === 2 && i % 10 > 3) continue;
        add(0.01 * side, r * cos(a), r * sin(a), j === 0 ? 1 : 0.65, 0.68 + rand() * 0.41, 5);
      }
    }
  // Three distinct systems of curves weave through the volume. Context
  // runs edge to edge. Inquiry splits around it. Independent checks cross
  // both. The end of each strand follows a contact on the lip of the shell.
  for (let family = 0; family < 3; family++) {
    const rows = [32, 22, 17][family];
    for (let j = 0; j < rows; j++) {
      const t = (j + 0.5) / rows - 0.5,
        band = j % 2 ? 1 : -1;
      const count = Math.ceil((j % 4 === 0 ? 470 : 322) * factor);
      const offset = rand();
      for (let i = 0; i < count; i++) {
        const u = (i + offset) / count,
          x = 2 * u - 1;
        // Flat silk near the seam, fully three-dimensional in the center.
        const winding = x * 4.72 + 0.5 * sin(x * 3.7);
        let y: number, z: number;
        const drift = rand() ** 11 * (rand() - 0.5) * 0.22;
        const thread = rand() * 0.005 + drift;
        if (family === 0) {
          const angle = winding + t * 3 + PI * (band > 0 ? 1 : 0);
          const width = 0.2 + 0.06 * (1 + sin(2 * angle + 4 * x)) + 0.07 * t;
          y = width * cos(angle) + 0.05 * sin(x * 8) + thread;
          z = width * sin(angle) + 0.068 * cos(x * 7);
        } else if (family === 1) {
          const angle = -x * 3.2 + t * 2.2 + 0.2;
          const width = 0.49 + 0.115 * cos(4 * x + t * 3) + 0.16 * t;
          y = band * width * cos(angle) + thread;
          z = band * width * sin(angle);
        } else {
          const angle = 1.23 + x * 2.15 - t * 1.26;
          const width = 0.74 + 0.065 * sin(t * 5 + x * 5);
          y = band * width * cos(angle) + thread;
          z = band * width * sin(angle);
        }
        const edge = abs(x) ** 5;
        const seam = (family / 3 + t * 0.24) * tau + PI * (band > 0 ? 1 : 0);
        y += (0.952 * cos(seam) - y) * edge;
        z += (0.952 * sin(seam) - z) * edge;
        const px = 1.1 * x + 0.09 * x ** 5 + 0.396 * z * edge;
        const brightness = 0.43 + 0.31 * rand() + (j % 4 === 0 ? 0.34 : 0);
        const light = brightness * (1 - 0.23 * edge) * (1 - abs(thread) * 6);
        add(px, y, z, 0.5 + 0.22 * rand() + 0.35 * (j % 4 === 0 ? 1 : 0), light, family);
      }
    }
  }

  return points.subarray(0, n);
}

// A compact, precomputed splat palette. Depth limits occlusion to the front
// of each sheet, while adjacent grains retain their brightest sample.
function raster(c: CanvasRenderingContext2D) {
  const width = c.canvas.width,
    height = c.canvas.height,
    px = c.createImageData(width, height);
  const palette = new Uint8ClampedArray(512 * 4);
  for (let i = 0; i < 512; i++) {
    const t = (i % 256) / 255,
      w = i >= 256;
    palette[4 * i] = w ? 199 + 56 * t : 202 + 126 * t;
    palette[4 * i + 1] = w ? 192 + 63 * t : 39 + 83 * t + 140 * t ** 4;
    palette[4 * i + 2] = w ? 188 + 67 * t : 8 + 52 * t + 194 * t ** 4;
    palette[4 * i + 3] = min(255, 578 * t);
  }
  const id = new Uint8Array(width * height);
  const depth = new Int16Array(width * height);
  const lum = new Uint8Array(width * height);
  const pixels = new Uint32Array(px.data.buffer),
    ramp = new Uint32Array(palette.buffer);
  const brushes = Array.from({ length: 144 }, (_, k) => {
    const d = (k >> 4) + 2,
      x = (k & 3) * 0.25 + 0.125,
      y = ((k >> 2) & 3) * 0.25 + 0.125,
      samples = [];
    for (let j = -5; j <= 5; j++)
      for (let i = -5; i <= 5; i++) {
        const f = 1 - (4 * ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2)) / (d * d);
        if (f > 0) samples.push(j * width + i, f * (1.48 - 0.48 * f));
      }
    return new Float32Array(samples);
  });
  return {
    // Vote across the visible grains under the fingertip, weighting nearer
    // grains more heavily. A lone speck on top of a braid won't steal a tap.
    inspect(x: number, y: number, radius: number) {
      const radius2 = radius * radius;
      const weights = [0, 0, 0, 0, 0];
      const u = Math.floor(x * width),
        v = Math.floor(y * height);
      for (let j = -radius; j <= radius; j++)
        for (let i = -radius; i <= radius; i++) {
          const distance = i * i + j * j;
          if (distance >= radius2 || u + i < 0 || u + i >= width || v + j < 0 || v + j >= height)
            continue;
          const label = id[(v + j) * width + u + i];
          if (label) weights[label] += radius2 - distance;
        }
      return weights.indexOf(max(...weights)) - 1;
    },
    begin() {
      id.fill(0);
      depth.fill(-32768);
      lum.fill(0);
      pixels.fill(0);
    },
    add(u: number, v: number, z: number, d: number, light: number, silver: boolean, group: number) {
      const x = (u * 4) | 0,
        y = (v * 4) | 0;
      if (x < 24 || y < 24 || x >= 4 * width - 24 || y >= 4 * height - 24) return;
      const brush = brushes[((clamp((d + 0.5) | 0, 2, 10) - 2) << 4) + (x & 3) + ((y & 3) << 2)];
      const p = (x >> 2) + width * (y >> 2),
        l = clamp(light) * 255,
        r = (z * 500) | 0;
      for (let j = 0; j < brush.length; j += 2) {
        const q = p + brush[j],
          f = (l * brush[j + 1]) | 0;
        if (r < depth[q] - 44 || f < 6 || (f <= lum[q] && r < depth[q] + 58)) continue;
        id[q] = group + 1;
        depth[q] = r;
        lum[q] = f;
        pixels[q] = ramp[f + (silver ? 256 : 0)];
      }
    },
    end() {
      c.putImageData(px, 0, 0);
    },
  };
}

export function surface(canvas: HTMLCanvasElement, quality: number) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const scene = material(quality),
    buffer = raster(c),
    width = c.canvas.width;
  const grain = width / 360 / sqrt(quality);
  function draw(
    angle: number,
    open: number,
    tiltInput: number,
    mode: number,
    mouseX: number,
    mouseY: number,
    pressure: number,
    progress: number,
  ) {
    const roll = -0.15 * open,
      cr = cos(roll),
      sr = sin(roll);
    const yaw = angle + 0.06,
      cy = cos(yaw),
      sy = sin(yaw),
      tilt = 0.14 + 0.13 * sy - 0.08 * open * sy * (1 + sy) + tiltInput,
      ct = cos(tilt),
      st = sin(tilt);
    const peel = 0.42 * open,
      cp = cos(peel),
      sp = sin(peel);
    const radius = 0.25 - (0.055 + 0.022 * sy * sy) * open;
    buffer.begin();
    for (let i = 0; i < scene.length; i += 6) {
      let x = scene[i],
        y = scene[i + 1],
        z = scene[i + 2];
      const group = scene[i + 5],
        shell = group >= 4,
        rim = group === 5;
      if ((rim && open < 0.015) || (!shell && open < 0.06)) continue;
      const side = x < 0 ? -1 : 1;
      if (shell) {
        const a = cp * x + side * (sp * z + 1.18 * open);
        z = cp * z - sp * side * x;
        x = a;
      } else x *= open;
      const rx = x * cy + z * sy,
        rz = z * cy - x * sy;
      const ry = y * ct - rz * st,
        depth = rz * ct + y * st;
      const X = rx * cr - ry * sr,
        Y = ry * cr + rx * sr;
      const scale = radius / (1 - depth * 0.135);
      let u = X * scale,
        v = Y * scale;
      const ox = u - mouseX,
        oy = v - mouseY;
      const press = pressure * max(0, 1 - (ox * ox + oy * oy) * 70) * clamp(0.35 + depth);
      u += ox * 0.55 * press;
      v += oy * 0.55 * press;
      let value = scene[i + 4],
        size = scene[i + 3],
        silver = false;
      const focus = clamp(1 - abs(mode - (shell ? 3 : group)));
      if (shell) {
        const light = clamp(0.19 - 0.28 * X - 0.81 * Y + 0.47 * depth);
        const edge = clamp(1 - 2.3 * abs(depth - 0.12));
        const shade = clamp(0.42 + 0.8 * depth);
        value *=
          0.13 + 0.73 * shade + 1.16 * edge * edge + 0.72 * light + 0.39 * press + 0.55 * open;
        value *= 1 - (0.69 - 0.32 * focus) * open;
        size *= 0.72 + 0.22 * depth + 0.32 * edge + 0.22 * light + 0.21 * press;
        if (rim) {
          value = (0.29 + 0.16 * depth + 0.31 * focus + 0.27 * scene[i + 4]) * open;
          size = 0.76 + 0.28 * focus;
          silver = focus < 0.5;
        }
      } else {
        const wave = progress < 1 ? max(0, 1 - abs(progress * 3.7 - 1.85 - x) * 2.6) : 0;
        value *= open * (0.56 + 0.56 * focus + 0.21 * depth + wave * focus + press * 0.28);
        size *= 0.94 + 0.33 * focus + 0.17 * depth;
        silver = focus < 0.5;
      }
      buffer.add(
        (0.5 + u) * width,
        (0.3 + v) * width,
        depth,
        grain * size,
        value,
        silver,
        shell ? 3 : group,
      );
    }
    buffer.end();
  }
  function inspect(e: MouseEvent, box: DOMRect) {
    return buffer.inspect(
      (e.clientX - box.left) / box.width,
      (e.clientY - box.top) / box.height,
      Math.round(clamp((10 * width) / box.width, 4, 24)),
    );
  }
  return { draw, inspect };
}
