export type Frame = { t: number; x: number; y: number; morph: number; entry: number };
const TAU = Math.PI * 2;
const { sin, cos, exp, pow } = Math;
function randomSequence() {
  let seed = 0x992717;
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}
export function prepare(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const mobile = w <= 740;
  const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3600000 / (w * h)));
  canvas.width = Math.ceil(w * dpr);
  canvas.height = Math.ceil(h * dpr);
  ctx.scale(dpr, dpr);
  const render = canvas.closest('#trace')
    ? ribbon(ctx, w, h, mobile)
    : formation(ctx, w, h, mobile);
  return (frame: Frame) => {
    ctx.clearRect(0, 0, w, h);
    render(frame);
    canvas.parentElement!.classList.add('rendered');
  };
}

function ribbon(ctx: CanvasRenderingContext2D, w: number, h: number, mobile: boolean) {
  // A projected bundle. The central filament remains continuous as the bundle twists.
  const strands = mobile ? 52 : 96,
    steps = mobile ? 110 : 240;
  const sinTable = new Float32Array(steps + 1);
  return ({ t, x, y, morph, entry }: Frame) => {
    const phase = t * 0.63 + 2.2 * morph;
    const bend = sin(phase) * 0.09;
    const offset = 0.38 * sin(phase) + morph * 0.7 + x * 0.24;
    for (let j = 0; j <= steps; j++) sinTable[j] = sin((Math.PI * j) / steps);
    for (let i = 0; i <= strands + 1; i++) {
      const active = i === strands + 1;
      const k = active ? 0 : (i / strands - 0.5) * 2;
      const amplitude = 1 - 0.2 * morph;
      const lift =
        sin(offset * 0.68) * 0.27 * amplitude -
        0.11 * sin(phase * 0.6) * morph +
        0.19 * y * exp(-42 * pow(-x * 0.5, 2)) +
        0.025 * sin(phase * 0.43);
      ctx.beginPath();
      const angle = k * 1.98 + phase * 0.43;
      const amplitude2 = sin(angle) * 0.025;
      for (let j = 0; j <= steps; j++) {
        const u = j / steps,
          center = u - 0.5;
        const s = sinTable[j];
        const a = center * TAU * (mobile ? 1.26 : 1.54);
        const twist = cos(a * 1.38 + offset + k * 0.89);
        const dy =
          sin(a + offset * 0.68) * 0.27 * amplitude + 0.11 * sin(2 * a - phase * 0.6) * morph;
        const spread = (0.13 + 0.22 * s) * k * twist;
        const bow = sin(a * 1.57 - offset + k * 1.23) * 0.075 * k;
        const lens = 0.19 * y * exp(-42 * pow(center - x * 0.5, 2));
        const vx = (u + 0.04 * k * sin(a * 1.45 + offset) * s) * w;
        const vy =
          h *
          (0.5 +
            (dy +
              spread +
              bow +
              amplitude2 +
              lens -
              lift * exp(-64 * center * center) +
              bend * center) *
              (0.67 + 0.33 * entry));
        if (!j) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.strokeStyle = active ? '#fa4618' : '#161614';
      ctx.lineWidth = active ? 3 : mobile ? 0.68 : 0.83;
      ctx.stroke();
      if (active) {
        ctx.strokeStyle = '#ffe7cb';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([48, 2 * w]);
        ctx.lineDashOffset = -((t * 0.33) % 1) * w * 1.6;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  };
}

// Project seeded points from the four original triangular faces. Their differing
// depths give the sign parallax. Edge sampling makes the folded planes legible.
function formation(ctx: CanvasRenderingContext2D, w: number, h: number, mobile: boolean) {
  const rnd = randomSequence();
  const faces = [
    [
      [79, 25, 0],
      [40, 217, -39],
      [106, 116, 32],
    ],
    [
      [79, 25, 0],
      [106, 116, 32],
      [171, 112, -15],
    ],
    [
      [244, 23, -36],
      [178, 124, 28],
      [205, 215, -5],
    ],
    [
      [178, 124, 28],
      [113, 128, -21],
      [205, 215, -5],
    ],
  ];
  const count = mobile ? 12500 : 27000;
  const dots = new Float32Array(count * 8);
  const spread = new Float32Array(count);
  const width = mobile ? Math.min(0.71 * w, h * 0.36) : Math.min(0.386 * w, 0.57 * h);
  const cx = w * (mobile ? 0.52 : 0.715),
    cy = h * (mobile ? 0.282 : 0.435);
  const background = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(h * 0.6, width * 1.13));
  background.addColorStop(0, '#194239');
  background.addColorStop(0.44, '#0a2622');
  background.addColorStop(1, '#020a0b');
  for (let i = 0; i < count; i++) {
    const face = i % 4;
    const [a, b, c] = faces[face];
    let p = rnd(),
      q = rnd();
    if (p + q > 1) {
      p = 1 - p;
      q = 1 - q;
    }
    const edge = rnd();
    if (edge < 0.073) q = 0;
    else if (edge < 0.14) p = 0;
    else if (edge < 0.21) p = 1 - q;
    const scatter = pow(rnd(), 7) * 0.5;
    const d = i * 8;
    for (let j = 0; j < 3; j++) {
      const value = a[j] * (1 - p - q) + b[j] * p + c[j] * q;
      dots[d + j] = (value - [142, 120, 0][j]) / 204 + scatter * (rnd() - 0.5);
    }
    dots[d + 3] = rnd() - 0.5;
    dots[d + 4] = rnd() - 0.5;
    dots[d + 5] = rnd();
    dots[d + 6] = rnd() * TAU;
    spread[i] = 0.075 * pow(dots[d + 5], 24);
    const shade = edge < 0.21 ? 0.94 : face % 2 ? 0.57 + 0.43 * (1 - q) : 0.1 + 0.45 * p;
    dots[d + 7] = shade * (1 - 0.9 * scatter) * (0.45 + rnd() * 0.68);
  }
  const sky = Array.from({ length: mobile ? 530 : 1400 }, () => [
    rnd() * w,
    rnd() * h,
    rnd(),
    rnd() * TAU,
  ]);
  return ({ t, x, y, morph, entry }: Frame) => {
    ctx.globalAlpha = 1;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d2fff0';
    const orbit = t * 0.31;
    for (const [sx, sy, r, a] of sky) {
      const size = r * r * 1.35 + 0.22;
      ctx.globalAlpha = (0.28 + 0.22 * sin(a + t * 0.8)) * Math.min(1, (sx * 1.9) / w);
      ctx.fillRect(
        sx + 17 * x * r + 9 * cos(orbit + a),
        sy + 13 * y * r + 9 * sin(orbit + a),
        size,
        size,
      );
    }
    // Project a rippling ground plane from rows of points.
    const rows = mobile ? 34 : 70,
      cols = mobile ? 112 : 228;
    for (let j = 1; j <= rows; j++) {
      const z = j / rows;
      const v = z * z;
      for (let i = 0; i < cols; i++) {
        const u = (i - cols * 0.5) / cols;
        const px = cx + w * u * (1.8 + v * 1.6) + x * v * 30;
        if (px < 0 || px > w) continue;
        const wave = sin(u * 10 + z * 4 + orbit) + 0.42 * sin(u * 21 + z * 8 - orbit * 1.8);
        const py =
          cy + width * (0.49 + 0.072 * wave + 0.075 * sin(13 * u + orbit + z * 7)) + h * v * 0.35;
        const size = (0.9 + 1.2 * v) * (mobile ? 0.83 : 1);
        ctx.globalAlpha =
          (0.15 + 0.36 * v + 0.19 * (1 + wave)) *
          Math.min(1, z * 6) *
          Math.min(1, (px / w) ** 2 * 1.65) *
          (mobile ? 0.6 : 1);
        ctx.fillRect(px, py, size, size);
      }
    }
    const ry = sin(orbit) * 0.22 + x * 0.48,
      rx = cos(orbit * 0.79) * 0.11 + y * 0.4;
    const ca = cos(ry),
      sa = sin(ry),
      cb = cos(rx),
      sb = sin(rx);
    const shift = 1 - entry;
    const breathe = sin(t * 1.3) * width * 0.013;
    for (let i = 0; i < count; i++) {
      const d = i * 8,
        r = dots[d + 5],
        a = dots[d + 6],
        wave = sin(a + orbit * 2);
      const scatter =
        (morph + shift) * (0.36 + r * 1.38) + 0.009 * wave + spread[i] * (wave + 1);
      const u = dots[d] + dots[d + 3] * scatter,
        v = dots[d + 1] + dots[d + 4] * scatter;
      const depth = dots[d + 2] + scatter * 0.21 * wave;
      const z = u * sa + depth * ca;
      const perspective = 1 / (1 + z * 0.28);
      const px = cx + width * (u * ca - depth * sa) * perspective;
      const py = cy + breathe + width * (v * cb - z * sb) * perspective;
      const size = (r > 0.995 ? 2.65 : 0.76 + r * 0.94) * (mobile ? 0.84 : 1.12);
      ctx.globalAlpha = Math.min(1, dots[d + 7] * (0.91 + 0.25 * wave));
      ctx.fillRect(px, py, size, size);
      // Sparse high-intensity sites break the stipple into a constellation.
      if (r > 0.997) {
        const ray = size * (3 + wave * 2);
        ctx.fillRect(px - ray, py + 0.5, ray * 2, 0.7);
        ctx.fillRect(px + 0.5, py - ray, 0.7, ray * 2);
      }
    }
    ctx.globalAlpha = 1;
  };
}
