// Equal-area samples on a sphere. The axis is tilted to echo the slanted brand mark.
// Dividing the two halves leaves the inner decision at its original coordinates.
export function surface(canvas: HTMLCanvasElement, count: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { cos, sin, sqrt, PI, abs, floor } = Math;
  const tau = 2 * PI;
  const points = new Float32Array(count * 3);
  const golden = PI * (3 - sqrt(5));
  for (let i = 0; i < count; i++) {
    const x = 1 - (2 * i + 1) / count;
    const r = sqrt(1 - x * x);
    points.set([x, r * cos(i * golden), r * sin(i * golden)], 3 * i);
  }
  // Bake the color ramp once. Back-facing samples should recede through the front.
  const colors = [
    '#65200d',
    '#933016',
    '#c7340b',
    '#de4114',
    '#ff5020',
    '#ff6a28',
    '#ff8942',
    '#ffbc7b',
    '#ffead7',
  ];
  // Reuse one buffer per shade. Rotate once per hemisphere instead of
  // transforming each dot, then paint all dots of the same ink in one pass.
  const bins = colors.map(() => new Float32Array(count * 3));
  const used = new Uint16Array(colors.length);
  const grain = Float32Array.from({ length: count }, (_, i) => 0.09 * cos(13 * points[i * 3]));
  const radius = canvas.width / 3.55;
  const pitch = 1 / sqrt(count);
  const half = canvas.width / 2;
  return (angle: number, opening: number, tilt: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(radius, 0, 0, radius, half, half);
    // On separation a short stream lifts off the palm, then settles inside the core.
    // The same path runs backwards if the visitor changes direction midway.
    if (opening > 0 && opening < 1) {
      const phase = Math.asin(2 * opening - 1) / PI + 0.5;
      for (let i = 0; i < 202; i++) {
        const t = 1.65 * phase - 0.56 * (i / 202);
        if (t <= 0 || t >= 1) continue;
        const a = golden * i;
        const spread = 1 - t;
        const x = cos(a) * (0.56 + 0.24 * sin(i)) * spread * spread + 0.22 * sin(a + 7 * t);
        const y = (1.49 + 0.22 * sin(3 * a)) * spread + 0.24 * t;
        ctx.globalAlpha = sin(t * PI);
        ctx.fillStyle = i % 4 === 0 ? '#ff733c' : '#fff2dc';
        ctx.fillRect(x, y, 0.012, 0.012);
      }
      ctx.globalAlpha = 1;
    }
    ctx.translate(0, -0.128 * opening);
    ctx.rotate(-0.28 + 0.22 * opening + tilt * (1 - 0.7 * opening));
    const gap = opening * 0.502;
    const c = cos(angle),
      s = sin(angle);
    const ring = (r: number, color: string, weight: number, dash: number[] = []) => {
      ctx.beginPath();
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.arc(0, 0, r, 0, PI * 2);
      ctx.stroke();
    };
    if (opening > 0) {
      ctx.globalAlpha = opening;
      ring(0.46, '#ffd7c9', 0.009, [0.012, 0.055]);
      ring(0.395, '#ff713d', 0.006);
      // Several observations, one inference, a separate boundary to cross.
      ctx.setLineDash([]);
      ctx.lineWidth = 0.014;
      for (let i = -1; i <= 1; i++) {
        ctx.strokeStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(-0.27, i * 0.18);
        ctx.bezierCurveTo(-0.14, i * 0.18, -0.14, 0, 0, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-0.27, i * 0.18, 0.024, 0, tau);
        ctx.fillStyle = '#fff';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0.18, 0);
      ctx.moveTo(0.2, -0.21);
      ctx.lineTo(0.2, 0.21);
      ctx.strokeStyle = '#ff784b';
      ctx.lineWidth = 0.023;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 0.055, 0, tau);
      ctx.fillStyle = '#ff6638';
      ctx.fill();
    }
    const spread = 1 - opening * 0.33;
    // Draw the rear hemisphere first so that it never covers the lit face.
    for (let pass = 0; pass < 2; pass++) {
      used.fill(0);
      ctx.globalAlpha = pass ? 1 : 0.48;
      for (let i = 0; i < points.length; i += 3) {
        const x = points[i];
        const y = points[i + 1] * c - points[i + 2] * s;
        const z = points[i + 1] * s + points[i + 2] * c;
        if (z >= 0 !== !!pass) continue;
        const rim = 1 - abs(z);
        const light = 0.42 + 0.37 * rim * rim - 0.2 * y - 0.048 * x + grain[i / 3];
        const lit = pass ? Math.max(1, Math.min(8, floor(9 * light))) : y < -0.5 ? 3 : 1;
        const size = pitch * (pass ? 1.84 + 0.19 * z : 1.21);
        const px = x * spread + (x < 0 ? -gap : gap);
        const bin = bins[lit];
        let offset = used[lit];
        bin[offset++] = px - size / 2;
        bin[offset++] = y * spread - size / 2;
        bin[offset++] = size;
        used[lit] = offset;
      }
      for (let tone = 0; tone < used.length; tone++) {
        if (!used[tone]) continue;
        ctx.fillStyle = colors[tone];
        const bin = bins[tone];
        for (let j = 0; j < used[tone]; j += 3) {
          ctx.fillRect(bin[j], bin[j + 1], bin[j + 2], bin[j + 2]);
        }
      }
    }
    ctx.globalAlpha = 1;
    if (opening) {
      ctx.globalAlpha = opening;
      ctx.strokeStyle = '#ff9b60';
      ctx.lineWidth = 0.008;
      for (const sign of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(gap * sign, 0, 0.02, spread, 0, 0, PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  };
}
