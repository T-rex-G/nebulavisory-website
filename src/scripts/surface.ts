// A perspective study of a split sampling surface and four evidence planes.
// Model coordinates use the radius of the assembled shell as the unit.
export function surface(canvas: HTMLCanvasElement, count: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { PI, cos, sin, sqrt, abs, min, max } = Math;
  const tau = PI * 2,
    size = canvas.width,
    unit = size * 0.335;
  const palette = [
    '#561708',
    '#8e2209',
    '#b8310d',
    '#e84011',
    '#ff5427',
    '#ff7537',
    '#ff994c',
    '#ffc383',
    '#ffe0b9',
    '#fff4e6',
  ];
  const coords = new Float32Array(5 * count),
    pitch = 1 / sqrt(count);
  const bins = palette.map(() => new Float32Array(3 * count));
  const lengths = new Uint16Array(bins.length);
  // Offset the latitudes around an oblique seam, then store the geometry once.
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const a = i * PI * (3 - sqrt(5)),
      r = sqrt(1 - y * y);
    coords.set(
      [cos(a) * r, y, sin(a) * r, 0.5 + 0.5 * cos(17 * y + 2 * sin(3 * a)), sin(471 * i)],
      5 * i,
    );
  }
  function ellipse(
    x: number,
    y: number,
    r: number,
    h: number,
    color: string,
    width: number,
    from = 0,
    to = tau,
  ) {
    ctx!.beginPath();
    ctx!.ellipse(x, y, r, h, 0, from, to);
    ctx!.strokeStyle = color;
    ctx!.lineWidth = width;
    ctx!.stroke();
  }
  function line(x: number, y: number, u: number, v: number, color: string, width: number) {
    ctx!.beginPath();
    ctx!.moveTo(x, y);
    ctx!.lineTo(u, v);
    ctx!.strokeStyle = color;
    ctx!.lineWidth = width;
    ctx!.stroke();
  }
  function bead(x: number, y: number, r: number, ink: string) {
    ctx!.fillStyle = ink;
    ctx!.beginPath();
    ctx!.arc(x, y, r, 0, tau);
    ctx!.fill();
  }
  function planes(layer: number, angle: number, tilt: number) {
    if (!ctx) return;
    ctx.save();
    ctx.rotate(0.045 * tilt);
    line(0, -0.92, 0, 0.92, '#ff5427', 0.009);
    for (let k = 0; k < 4; k++) {
      const y = (k - 1.5) * 0.43;
      const active = max(0, 1 - abs(k - layer));
      const rad = 0.385 + active * 0.078;
      const aspect = 0.32 + 0.048 * tilt;
      const ink = active > 0.5 ? '#ff692f' : '#bababa';
      ctx.save();
      ctx.translate(0, y);
      ctx.scale(rad, rad * aspect);
      ctx.fillStyle = '#090909';
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, tau);
      ctx.fill();
      for (let s = 1; s <= 4; s++)
        ellipse(0, s * 0.055, 1, 1, s === 4 ? ink : '#73737388', 0.012, 0, PI);
      ellipse(0, 0, 1, 1, ink, 0.023);
      ellipse(0, 0, 0.84, 0.84, ink, 0.009);
      ctx.rotate(angle * (0.52 + 0.1 * k) + k);
      for (let i = 0; i < 36; i++) {
        ctx.rotate(tau / 36);
        line(0.9, 0, i % 3 ? 0.945 : 0.992, 0, ink, 0.012);
        if (i % 3 === 0) {
          const long = i % 2 === 0;
          if (k === 0) bead(long ? 0.39 : 0.66, 0, 0.054, long ? 'white' : ink);
          if (k === 1) {
            line(0.12, 0, 0.59, 0, ink, 0.021);
            bead(0.62, 0, 0.049, 'white');
          }
          if (k === 2) {
            line(-0.24, 0.47, 0.24, 0.47, ink, 0.023);
            bead(0.42, 0, 0.035, 'white');
          }
          if (k === 3) ellipse(0, 0, 0.65, 0.65, ink, 0.095, 0.07, 0.48);
        }
      }
      ctx.restore();
      bead(0, y, 0.043, ink);
      bead(0, y, 0.018, 'white');
      if (active > 0) {
        ctx.globalAlpha *= active;
        line(-0.52, y, 0.52, y, '#ff54278a', 0.006);
        bead(-0.52, y, 0.018, '#ff8862');
        bead(0.52, y, 0.018, '#ff8862');
        ctx.globalAlpha /= active;
      }
    }
    ctx.restore();
  }
  return (
    angle: number,
    opening: number,
    tilt: number,
    layer = 0,
    pulse = 0,
    px = 0,
    py = 0,
    force = 0,
  ) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.setTransform(unit, 0, 0, unit, size / 2, size / 2);
    const scale = 1 - opening * 0.53,
      gap = opening * 0.914;
    const cx = cos(angle),
      sx = sin(angle),
      ct = cos(tilt),
      st = sin(tilt);
    ctx.save();
    ctx.rotate(-0.29 * (1 - opening));
    // Backlight and optical rim follow each cap. No full-frame blur or readback.
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * gap, 0);
      ctx.scale(scale * side, scale);
      ctx.beginPath();
      ctx.arc(0, 0, 1.032, -PI / 2, PI / 2);
      ctx.closePath();
      ctx.clip();
      const light = ctx.createRadialGradient(0, 0.14, 0.03, 0, 0, 1.04);
      light.addColorStop(0, '#100402');
      light.addColorStop(0.7, '#3b0d02');
      light.addColorStop(0.945, '#8e2606');
      light.addColorStop(1, '#240901');
      ctx.fillStyle = light;
      ctx.fillRect(0, -1.04, 1.05, 2.08);
      ctx.restore();
      ellipse(
        side * gap,
        0,
        scale * 1.035,
        scale * 1.035,
        '#ff8143b0',
        0.005,
        side === 1 ? -PI / 2 : PI / 2,
        side === 1 ? PI / 2 : PI * 1.5,
      );
      if (opening > 0.05) {
        ellipse(side * gap, 0, 0.063 * opening, scale, '#ffb279', 0.006);
        ellipse(side * gap, 0, 0.035 * opening, 0.94 * scale, '#b9582f', 0.004);
      }
    }
    lengths.fill(0);
    const mx = px * 0.958 - py * 0.286,
      my = px * 0.286 + py * 0.958;
    for (let i = 0; i < coords.length; i += 5) {
      const x = coords[i] * cx + coords[i + 2] * sx;
      const z0 = coords[i + 2] * cx - coords[i] * sx;
      const y = coords[i + 1] * ct - z0 * st,
        z = coords[i + 1] * st + z0 * ct;
      const side = x < 0 ? -1 : 1;
      const distance = 4.3 / (4.3 - z);
      const edge = 1 - abs(z);
      const scatter = pulse * (0.21 + 0.22 * coords[i + 4]) * (1 - 0.55 * opening);
      const r = (scale + scatter) * distance;
      let u = x * r + side * gap,
        v = y * r;
      if (force > 0 && z > 0) {
        const dx = u - mx,
          dy = v - my,
          d = dx * dx + dy * dy;
        if (d < 0.21) {
          const push = force * (1 - d / 0.21) ** 2 * 1.95;
          u += dx * push;
          v += dy * push;
        }
      }
      const band = coords[i + 3];
      const energy =
        z < 0 ? 0.7 + edge * edge * 2 : 2.3 + edge * edge * 4.9 - 1.86 * y - 0.56 * x + band * 1.6;
      const tone = max(0, min(9, (energy + coords[i + 4] * 0.86 + scatter * 4) | 0));
      const b = bins[tone],
        j = lengths[tone];
      const dot = pitch * (z < 0 ? 0.92 : 1.49 + band * 0.46) * distance * (1 - 0.32 * opening);
      b[j] = u;
      b[j + 1] = v;
      b[j + 2] = dot;
      lengths[tone] += 3;
    }
    // Small aligned samples in one draw per shade.
    for (let i = 0; i < bins.length; i++) {
      const b = bins[i];
      ctx.beginPath();
      for (let j = 0; j < lengths[i]; j += 3) {
        const d = b[j + 2];
        ctx.rect(b[j] - d * 0.5, b[j + 1] - d * 0.5, d, d);
      }
      ctx.fillStyle = palette[i];
      ctx.fill();
    }
    if (opening < 1) {
      ctx.globalAlpha = 1 - opening;
      for (let k = 0; k < 3; k++) {
        const latitude = (k - 1) * 0.16;
        ellipse(0, latitude, 1.015, 0.235, '#ffb08866', 0.004, 0, PI);
        const phase = angle + 0.55 * k + 0.42;
        ellipse(0, latitude, 1.015, 0.235, '#ffe6cb', k === 1 ? 0.012 : 0.006, phase, phase + 0.89);
        bead(cos(phase) * 1.015, latitude + 0.235 * sin(phase), 0.024, '#fff7df');
      }
    }
    ctx.restore();
    if (opening > 0.12) {
      ctx.save();
      ctx.globalAlpha = (opening - 0.12) / 0.88;
      ctx.scale(opening, opening);
      planes(layer, angle, tilt);
      ctx.restore();
    }
  };
}
