// The drawing and the pointing surface use the same physical coordinates.
// Radius of the assembled shell is 1, centered on the backing square.
const radius = 0.335;
const step = 0.5;
export function layerAt(point: Pick<MouseEvent, 'clientX' | 'clientY'>, bounds: DOMRect) {
  const u = (point.clientX - bounds.left - bounds.width / 2) / (bounds.width * radius);
  const v = (point.clientY - bounds.top - bounds.height / 2) / (bounds.height * radius);
  const row = Math.round(v / step + 1.5);
  return Math.abs(u) < 0.7 && row >= 0 && row < 4 && Math.abs(v - (row - 1.5) * step) < 0.228
    ? row
    : -1;
}

export function surface(canvas: HTMLCanvasElement, count: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { PI, cos, sin, sqrt, abs, min, max } = Math;
  const tau = PI * 2,
    size = canvas.width,
    unit = size * radius;
  const palette = [
    '#591304',
    '#952508',
    '#ca350b',
    '#ef4510',
    '#ff5427',
    '#ff7537',
    '#ff954a',
    '#ffbb74',
    '#ffdbad',
    '#fff5de',
  ];
  const coords = new Float32Array(6 * count),
    pitch = 1 / sqrt(count);
  const bins = palette.map(() => new Float32Array(3 * count));
  const lengths = new Uint16Array(bins.length);
  // Small reproducible perturbations prevent uniform lattices. Two ridges
  // under the surface catch light and follow the shell during rotation.
  for (let i = 0; i < count; i++) {
    const latitude = 1 - (2 * (i + 0.5)) / count;
    const a = i * PI * (3 - sqrt(5)) + pitch * 1.8 * sin(49.137 * i);
    const y = max(
      -1,
      min(1, latitude + pitch * 1.65 * sin(893.07 * i) * sqrt(1 - latitude * latitude)),
    );
    const r = sqrt(1 - y * y);
    const x = cos(a) * r,
      z = sin(a) * r;
    const wave = sin(11 * y + 5 * x + 3 * sin(3 * x + z) + 2 * z) + 0.6 * cos(17 * x * y + 6 * z);
    const texture = sin(279.4 * i + cos(87 * i));
    const height = 1 + 0.029 * wave + 0.036 * texture;
    coords.set([x * height, y * height, z * height, wave, texture, cos(77.12 * i + sin(i))], i * 6);
  }
  function cutaway(layer: number, progress: number) {
    if (!ctx) return;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const dark = '#100805',
      paper = '#fff2e3',
      signal = '#ff642c';
    function path(points: number[], ink: string, w = 0.016) {
      ctx!.beginPath();
      ctx!.strokeStyle = ink;
      ctx!.lineWidth = w;
      ctx!.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) ctx!.lineTo(points[i], points[i + 1]);
      ctx!.stroke();
    }
    function node(x: number, y: number, r: number, ink: string, fill = dark) {
      ctx!.beginPath();
      ctx!.arc(x, y, r, 0, tau);
      ctx!.fillStyle = fill;
      ctx!.fill();
      ctx!.strokeStyle = ink;
      ctx!.lineWidth = 0.016;
      ctx!.stroke();
    }
    // Each signal travels through the selected path once. The stopped
    // branch shares the x-coordinate of the permitted branch up to its gate.
    function trace(points: number[], ink: string) {
      path(points, ink);
      if (ink !== signal || progress <= 0 || progress >= 1) return;
      const x = min(points[points.length - 2], -0.45 + progress * 0.91);
      if (x < points[0]) return;
      for (let i = 2; i < points.length; i += 2) {
        if (x > points[i]) continue;
        const fraction = (x - points[i - 2]) / (points[i] - points[i - 2]);
        const y = points[i - 1] + fraction * (points[i + 1] - points[i - 1]);
        ctx!.save();
        ctx!.setLineDash([]);
        node(x, y, 0.074, '#ff854420', '#ff874855');
        node(x, y, 0.028, paper, paper);
        ctx!.restore();
        break;
      }
    }
    // Set type at CSS-pixel scale so engines with minimum font sizes agree.
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (let i = 0; i < 4; i++) {
      const y = (i - 1.5) * step;
      const weight = max(0, 1 - abs(i - layer));
      const ink = weight > 0.5 ? signal : '#bebdba';
      ctx.save();
      ctx.translate(0, y);
      const scale = 0.92 + 0.14 * weight;
      if (weight > 0) {
        ctx.save();
        ctx.globalAlpha *= weight;
        const light = ctx.createLinearGradient(-0.69, 0, 0.67, 0);
        light.addColorStop(0, '#ff541635');
        light.addColorStop(1, '#ff541600');
        ctx.fillStyle = light;
        ctx.fillRect(-0.68, -0.2, 1.36, 0.4);
        path([-0.68, -0.2, -0.68, 0.2], signal, 0.021);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(-0.512, 0);
      ctx.scale(0.01, 0.01);
      ctx.font = '500 13.8px monospace';
      ctx.fillStyle = ink;
      ctx.fillText('0' + (i + 1), 0, 0);
      ctx.restore();
      ctx.translate(0.13, 0);
      ctx.scale(scale, scale);
      if (i === 0) {
        // Independent observations attach to the same event.
        for (const index of [-1, 0, 1]) {
          const v = index * 0.135;
          trace([-0.43, v, -0.17, v, 0.015, 0, 0.4, 0], ink);
          node(-0.43, v, 0.034, paper);
          node(-0.17, v, 0.012, ink, ink);
        }
        node(0.035, 0, 0.054, ink, ink);
        path([0.345, -0.083, 0.454, -0.083, 0.454, 0.083, 0.345, 0.083, 0.345, -0.083], paper);
      } else if (i === 1) {
        // Same inputs, competing explanations. Neither is a verdict.
        for (const side of [-1, 1]) {
          const v = side * 0.114;
          if (side > 0) ctx.setLineDash([0.033, 0.034]);
          trace([-0.42, 0, -0.17, 0, 0.02, v, 0.42, v], ink);
          ctx.setLineDash([]);
          node(0.42, v, 0.049, paper);
          node(0.02, v, 0.02, ink, ink);
        }
        node(-0.42, 0, 0.043, ink, ink);
        path([-0.17, -0.059, -0.112, 0, -0.17, 0.059, -0.228, 0, -0.17, -0.059], paper);
      } else if (i === 2) {
        // Bring in a second record on a separate path.
        for (const s of [-1, 1]) {
          const v = s * 0.099;
          trace([-0.44, v, 0.055, v, 0.18, 0, 0.35, 0], ink);
          for (let point = 0; point < 3; point++) node(-0.415 + 0.174 * point, v, 0.022, paper);
        }
        path([0.355, -0.017, 0.409, 0.047, 0.499, -0.078], ink, 0.036);
      } else {
        // A request passes only at the gate. A second stops at the bar.
        trace([-0.45, 0, -0.275, 0, -0.137, -0.1, 0.46, -0.1], ink);
        path([0.398, -0.16, 0.472, -0.1, 0.398, -0.04], ink, 0.024);
        trace([-0.275, 0, -0.137, 0.1, 0.071, 0.1], ink);
        node(-0.45, 0, 0.037, ink, ink);
        path([0.073, -0.047, 0.073, 0.165], paper, 0.03);
        path([0.073, -0.189, 0.073, -0.166], paper, 0.03);
        ctx.setLineDash([0.022, 0.038]);
        path([0.122, 0.1, 0.32, 0.1], '#b9b9b9');
        ctx.setLineDash([]);
        path([0.36, 0.044, 0.47, 0.155], ink, 0.025);
        path([0.47, 0.044, 0.36, 0.155], ink, 0.025);
      }
      ctx.restore();
    }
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
    progress = 1,
  ) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.setTransform(unit, 0, 0, unit, size / 2, size / 2);
    const scale = 1 - 0.43 * opening,
      gap = 0.794 * opening;
    const cx = cos(angle),
      sx = sin(angle),
      ct = cos(tilt),
      st = sin(tilt);
    const roll = 0.31 * (1 - opening);
    ctx.save();
    ctx.rotate(-roll);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * gap, 0);
      ctx.scale(scale * side, scale);
      ctx.beginPath();
      ctx.arc(0, 0, 1.19, -PI / 2, PI / 2);
      ctx.closePath();
      ctx.clip();
      const light = ctx.createRadialGradient(0, 0, 0.02, 0, 0, 1.195);
      light.addColorStop(0, '#150603');
      light.addColorStop(0.48, '#3c0902');
      light.addColorStop(0.74, '#942300');
      light.addColorStop(0.847, '#df410f');
      light.addColorStop(0.912, '#fc501432');
      light.addColorStop(1, '#ff541400');
      ctx.fillStyle = light;
      ctx.fillRect(0, -1.2, 1.2, 2.4);
      ctx.restore();
    }
    lengths.fill(0);
    const mx = ((px * cos(roll) - py * sin(roll)) * 0.37) / radius;
    const my = ((px * sin(roll) + py * cos(roll)) * 0.37) / radius;
    for (let i = 0; i < coords.length; i += 6) {
      const x = coords[i] * cx + coords[i + 2] * sx;
      const z0 = coords[i + 2] * cx - coords[i] * sx;
      const y = coords[i + 1] * ct - z0 * st,
        z = coords[i + 1] * st + z0 * ct;
      const side = x < 0 ? -1 : 1;
      // In the cutaway, points turn behind the dark inner lip of each cap.
      if (abs(x) < 0.095 * opening) continue;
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
      const band = coords[i + 3],
        grain = coords[i + 5];
      const energy =
        z < 0
          ? 0.4 + edge * edge * 3.8
          : 3.7 + edge * edge * 4.9 - 1.1 * y - 0.45 * x + band * 1.64;
      const tone = max(0, min(9, (energy + grain * 1.46 + scatter * 4) | 0));
      const b = bins[tone],
        j = lengths[tone];
      const dot =
        pitch *
        (z < 0 ? 0.48 : 0.64 + 0.22 * grain + 0.093 * band) *
        distance *
        (1 - 0.43 * opening);
      b[j] = u;
      b[j + 1] = v;
      b[j + 2] = max(0.003, dot);
      lengths[tone] += 3;
    }
    for (let i = 0; i < bins.length; i++) {
      const b = bins[i];
      if (i >= 5) {
        // Only bright samples receive a low-opacity penumbra.
        ctx.beginPath();
        for (let j = 0; j < lengths[i]; j += 3) {
          const r = b[j + 2] * 2.1;
          ctx.moveTo(b[j] + r, b[j + 1]);
          ctx.arc(b[j], b[j + 1], r, 0, tau);
        }
        ctx.fillStyle = palette[i] + '1f';
        ctx.fill();
      }
      ctx.beginPath();
      for (let j = 0; j < lengths[i]; j += 3) {
        const r = b[j + 2];
        ctx.moveTo(b[j] + r, b[j + 1]);
        ctx.arc(b[j], b[j + 1], r, 0, tau);
      }
      ctx.fillStyle = palette[i];
      ctx.fill();
    }
    if (opening > 0.05) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * gap, 0);
        ctx.scale(side, 1);
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.065 * opening, scale * 1.03, 0, 0, tau);
        ctx.fillStyle = '#190501';
        ctx.fill();
        ctx.strokeStyle = '#ff9a66';
        ctx.lineWidth = 0.009;
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
    if (opening > 0.18) {
      ctx.save();
      ctx.globalAlpha = (opening - 0.18) / 0.82;
      ctx.scale(opening, opening);
      cutaway(layer, progress);
      ctx.restore();
    }
  };
}
