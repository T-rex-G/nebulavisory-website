// Horizon. A cutaway volume with a tabbed case file.
// All samples are generated once per quality tier and backing size.
const { sin, cos, PI, abs, min, max, sqrt } = Math,
  tau = 2 * PI;
const clamp = (v: number, a = 0, b = 1) => max(a, min(b, v));

function material(factor: number) {
  let seed = 482;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  // Six channels per grain. At most 39,110 shell samples in the two hemispheres.
  const capacity = 39110;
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
    begin() {
      depth.fill(-32768);
      lum.fill(0);
      pixels.fill(0);
    },
    add(u: number, v: number, z: number, d: number, light: number, silver: boolean) {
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

// The dossier stays facing the reader as the two half shells turn. Draw each
// sheet at a different depth. The same projection drives the physical tabs
// and their touch targets, even when the case is angled or partly open.
function dossier(c: CanvasRenderingContext2D) {
  let inverse: DOMMatrix | undefined;
  let nextPage = 0;
  const ink = '#161616',
    signal = '#ff5427';
  function wash(x1: number, y1: number, x2: number, y2: number, ...tones: string[]) {
    const gradient = c.createLinearGradient(x1, y1, x2, y2);
    tones.forEach((tone, i) => gradient.addColorStop(i / (tones.length - 1), tone));
    return gradient;
  }
  function label(text: string, x: number, y: number, size: number, color = ink, mono = false) {
    c.fillStyle = color;
    c.font =
      (mono ? '540 ' : '620 ') +
      size +
      'px ' +
      (mono ? 'Mono, monospace' : 'Instrument, sans-serif');
    c.fillText(text, x, y, 316);
  }
  function paper(index: number) {
    // Folded corner and its shadows, perforated margin and a steel wire clip.
    const leaf = new Path2D('M-194 -139H140L194 -85V183H-194Z');
    c.fillStyle = '#0007';
    c.translate(0, 10);
    c.fill(leaf);
    c.translate(0, -10);
    c.fillStyle = wash(-194, -139, 194, 183, '#b1b0ac', '#f8f7f3', '#dad9d5', '#f7f6f2', '#c0bfba');
    c.fill(leaf);
    c.save();
    c.clip(leaf);
    // Ruled stock. Etched corner shade under the folded edge.
    c.fillStyle = '#0000000d';
    for (let y = -139; y < 183; y += 4) c.fillRect(-194, y, 388, 1);
    for (let x = 0; x < 16; x++) c.fillRect(-194 + 3 * x, -139, 1, 322);
    c.restore();
    c.fillStyle = wash(127, -99, 176, -50, '#525252', '#92918f00');
    c.fill(new Path2D('M137 -136L194 -79V-55L129 -71Z'));
    c.fillStyle = wash(136, -92, 168, -120, '#efefec', '#ffffff', '#a09f9d');
    c.fill(new Path2D('M140 -139L140 -85L194 -85Z'));
    c.fillStyle = '#636363';
    c.fillRect(-150, -139, 1, 322);
    for (let i = -112; i < 180; i += 33) {
      c.beginPath();
      c.arc(-171, i, 7, 0, tau);
      c.fillStyle = '#393939';
      c.fill();
      c.strokeStyle = '#ffffff90';
      c.lineWidth = 2;
      c.stroke();
    }
    const clip = new Path2D('M-130 -139V-85A14 14 0 0 0 -102 -85V-143A10 10 0 0 0 -122 -143V-92');
    c.lineWidth = 6;
    c.strokeStyle = '#0005';
    c.translate(2, 3);
    c.stroke(clip);
    c.translate(-2, -3);
    c.strokeStyle = wash(-130, -136, -118, -85, '#101010', '#858585', '#252525', '#000');
    c.stroke(clip);
    c.lineWidth = 1.2;
    c.strokeStyle = '#ddd';
    c.stroke(clip);
    label(['CASE FILE', 'EXPORT', 'EVIDENCE', 'CHANGE'][index], -79, -87, 34, ink, true);
    c.fillStyle = ink;
    c.fillRect(-130, -56, 294, 3);
    if (index < 2) {
      label(index ? 'Public report' : 'Private note', -127, 0, 47);
      if (!index) {
        c.fillStyle = signal;
        c.fill(new Path2D('M-128 34L100 28L92 90L-132 95Z'));
      }
      label('EMBER', -113, 83, 62, ink, true);
      if (index) {
        c.lineWidth = 7;
        c.strokeStyle = '#df3c10';
        c.stroke(new Path2D('M62 17C-77 14 -119 41 -128 67C-142 121 94 122 106 58Q112 19 -52 29'));
      }
      c.fillStyle = '#484846';
      c.fillRect(-128, 132, 287, 3);
      c.fillRect(-128, 144, index ? 200 : 148, 3);
      c.fillRect(-128, 156, index ? 140 : 195, 3);
    } else if (index === 2) {
      label('Report', -127, 0, 42);
      label('Match', -127, 46, 41, ink, true);
      c.lineWidth = 8;
      c.strokeStyle = '#dc3c11';
      c.stroke(new Path2D('M70 8L94 32L153 -28'));
      c.fillStyle = '#777';
      c.fillRect(-128, 67, 290, 2);
      label('Archive', -127, 112, 40);
      label('Untested', -127, 154, 35, ink, true);
      label('?', 92, 141, 64);
    } else {
      label('Export filter', -127, 0, 46);
      c.save();
      c.rotate(-0.074);
      c.fillStyle = signal;
      c.fillRect(-128, 31, 280, 74);
      c.strokeStyle = ink;
      c.lineWidth = 3;
      c.strokeRect(-120, 38, 264, 60);
      label('PENDING', -89, 85, 48, ink, true);
      c.restore();
      label('Owner', -127, 154, 35);
      c.fillStyle = ink;
      c.fillRect(0, 154, 161, 2);
    }
  }
  return {
    inspect(x: number, y: number) {
      if (!inverse) return -1;
      const p = inverse.transformPoint({ x, y });
      if (abs(p.x) > 224 || p.y < -265 || p.y > 216) return -1;
      if (p.y > -143) return nextPage;
      return clamp(Math.floor((p.x + 210) / 105), 0, 3);
    },
    draw(open: number, angle: number, tilt: number, selected: number, progress: number) {
      inverse = undefined;
      if (open < 0.15) return;
      const reveal = (open - 0.15) / 0.85;
      const scale = (c.canvas.width / 1000) * reveal;
      const depth = sin(angle);
      c.save();
      c.translate(c.canvas.width * 0.5, c.canvas.height * 0.5);
      c.scale(scale, scale);
      c.rotate(-0.084 + 0.035 * depth - 0.22 * (1 - reveal));
      c.transform(1 - 0.08 * abs(depth), -0.02 * depth, tilt, 1, 0, 0);
      c.globalAlpha = reveal;
      inverse = c.getTransform().inverse();
      nextPage = (selected + 1) % 4;
      // Raised tab and exposed edges of the file jackets.
      for (const index of [0, 1, 2, 3]) {
        const active = index === selected;
        const x = -210 + 105 * index;
        const y = active ? -245 : -226;
        c.beginPath();
        c.roundRect(x, y, 99, 98, 3);
        c.fillStyle = active ? signal : wash(x, y, x, y + 75, '#3b3b3b', '#1d1d1d', '#101010');
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = active ? '#ffab80' : '#939393';
        c.stroke();
        label('0' + (index + 1), x + 27, y + 45, 36, active ? ink : '#fff', true);
      }
      for (let j = 3; j >= 0; j--) {
        c.save();
        c.translate(-j * 9 * depth, j * 8);
        c.rotate((j % 2 ? 1 : -1) * 0.033 * j);
        c.beginPath();
        c.roundRect(-216, -161, 432, 369, 3);
        c.fillStyle = wash(-218, -154, 219, 164, '#858585', '#212121', '#414141', '#151515');
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = '#b0b0b0';
        c.stroke();
        for (let line = 1; line < 4; line++) {
          c.fillStyle = line === 1 ? '#eee' : '#888';
          c.fillRect(-207, 209 + line * 2, 414, 1);
        }
        c.restore();
      }
      const lift = (1 - progress) ** 3;
      c.translate(13 * depth + 42 * lift, -34 * lift);
      c.rotate(0.022 + 0.16 * lift);
      paper(selected);
      c.restore();
    },
  };
}

export function surface(canvas: HTMLCanvasElement, quality: number) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const scene = material(quality),
    buffer = raster(c),
    file = dossier(c),
    width = c.canvas.width,
    height = c.canvas.height;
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
    const radius = 0.25 - (0.077 + 0.022 * sy * sy) * open;
    const focus = mode === 3 ? 1 : 0;
    buffer.begin();
    for (let i = 0; i < scene.length; i += 6) {
      let x = scene[i],
        z = scene[i + 2];
      const y = scene[i + 1];
      const rim = scene[i + 5] === 5;
      if (rim && open < 0.015) continue;
      const side = x < 0 ? -1 : 1;
      const a = cp * x + side * (sp * z + 1.52 * open);
      z = cp * z - sp * side * x;
      x = a;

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
        silver = open * 0.78 > ((i / 6) % 103) / 103;

      const light = clamp(0.19 - 0.28 * X - 0.81 * Y + 0.47 * depth);
      const edge = clamp(1 - 2.3 * abs(depth - 0.12));
      const shade = clamp(0.42 + 0.8 * depth);
      value *= 0.13 + 0.73 * shade + 1.16 * edge * edge + 0.72 * light + 0.39 * press + 0.55 * open;
      value *= 1 - (0.69 - 0.32 * focus) * open;
      size *= 0.72 + 0.22 * depth + 0.32 * edge + 0.22 * light + 0.21 * press;
      if (rim) {
        value = (0.29 + 0.16 * depth + 0.31 * focus + 0.27 * scene[i + 4]) * open;
        size = 0.76 + 0.28 * focus;
        silver = false;
      }
      buffer.add((0.5 + u) * width, (0.3 + v) * width, depth, grain * size, value, silver);
    }
    buffer.end();
    file.draw(open, angle, tiltInput, mode, progress);
  }
  function inspect(e: MouseEvent, box: DOMRect) {
    return file.inspect(
      ((e.clientX - box.left) * width) / box.width,
      ((e.clientY - box.top) * height) / box.height,
    );
  }
  return { draw, inspect };
}
