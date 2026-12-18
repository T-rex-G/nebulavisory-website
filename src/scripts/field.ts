type Mode = 'orbit' | 'network' | 'still';
type Vector = { x: number; y: number; z: number };
type Projected = Vector & { scale: number };

const canvas = document.querySelector<HTMLCanvasElement>('.field-canvas');
const status = document.querySelector<HTMLElement>('[data-field-status]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// A small, deterministic field keeps the artwork reproducible and avoids a
// dependency on a remote renderer. The existing globe remains the fallback.
let seed = 7319;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const unit = (): Vector => {
  const y = random() * 2 - 1;
  const angle = random() * Math.PI * 2;
  const radius = Math.sqrt(1 - y * y);
  return { x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius };
};
const stars = Array.from({ length: 560 }, () => {
  const direction = unit();
  const distance = 0.18 + random() * 0.82;
  return {
    x: direction.x * distance,
    y: direction.y * distance,
    z: direction.z * distance,
    size: 0.35 + random() * 1.15,
    alpha: 0.18 + random() * 0.62,
  };
});
const nodes = Array.from({ length: 24 }, () => unit());
const links: Array<[number, number]> = [];
for (let i = 0; i < nodes.length; i++) {
  const distances = nodes
    .map((node, index) => ({ index, dot: node.x * nodes[i].x + node.y * nodes[i].y + node.z * nodes[i].z }))
    .filter(({ index }) => index !== i)
    .sort((a, b) => b.dot - a.dot);
  for (const { index } of distances.slice(0, 2)) {
    const link: [number, number] = [i, index];
    if (!links.some(([a, b]) => (a === link[0] && b === link[1]) || (a === link[1] && b === link[0])))
      links.push(link);
  }
}
const grid: Vector[][] = [];
for (const latitude of [-60, -30, 0, 30, 60]) {
  const line: Vector[] = [];
  const phi = (latitude * Math.PI) / 180;
  for (let step = 0; step <= 72; step++) {
    const theta = (step / 72) * Math.PI * 2;
    line.push({ x: Math.cos(theta) * Math.cos(phi), y: Math.sin(phi), z: Math.sin(theta) * Math.cos(phi) });
  }
  grid.push(line);
}
for (let longitude = 0; longitude < 12; longitude++) {
  const line: Vector[] = [];
  const theta = (longitude / 12) * Math.PI * 2;
  for (let step = 0; step <= 48; step++) {
    const phi = (step / 48) * Math.PI * 2;
    line.push({ x: Math.cos(phi) * Math.cos(theta), y: Math.sin(phi), z: Math.cos(phi) * Math.sin(theta) });
  }
  grid.push(line);
}

let mode: Mode = 'orbit';
let density = 70;
let paused = reduce.matches;
let visible = true;
let pointerActive = false;
let pointer = { x: 0, y: 0 };
let target = { x: 0, y: 0 };
let elapsed = 0;
let previous = 0;
let frame = 0;
let width = 0;
let height = 0;
let context: CanvasRenderingContext2D | null = null;

function project(point: Vector, cx: number, cy: number, radius: number): Projected {
  const angle = mode === 'still' ? 0 : elapsed * 0.075;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const x = point.x * cosine - point.z * sine;
  const z = point.x * sine + point.z * cosine;
  const tilt = -0.24;
  const y = point.y * Math.cos(tilt) - z * Math.sin(tilt);
  const depth = point.y * Math.sin(tilt) + z * Math.cos(tilt);
  const scale = 1 / (1 - depth * 0.2);
  return { x: cx + x * radius * scale, y: cy + y * radius * scale, z: depth, scale };
}

function drawGrid(cx: number, cy: number, radius: number) {
  if (!context) return;
  context.lineWidth = 0.65;
  context.strokeStyle = mode === 'network' ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.08)';
  for (const line of grid) {
    context.beginPath();
    line.forEach((point, index) => {
      const projected = project(point, cx, cy, radius);
      if (index === 0) context!.moveTo(projected.x, projected.y);
      else context!.lineTo(projected.x, projected.y);
    });
    context.stroke();
  }
}

function drawOrbits(cx: number, cy: number, radius: number) {
  if (!context) return;
  context.save();
  context.translate(cx, cy);
  context.rotate(-0.27);
  for (let index = 0; index < 3; index++) {
    context.beginPath();
    context.ellipse(0, 0, radius * (1.18 + index * 0.1), radius * (0.25 + index * 0.045), index * 0.22, 0, Math.PI * 2);
    context.strokeStyle = `rgba(255,255,255,${0.18 - index * 0.035})`;
    context.lineWidth = index === 0 ? 1 : 0.7;
    context.setLineDash(index === 1 ? [2, 9] : [34, 12, 2, 12]);
    context.lineDashOffset = mode === 'still' ? 0 : -elapsed * (8 + index * 3);
    context.stroke();
  }
  context.restore();
  context.setLineDash([]);
}

function draw() {
  if (!context || !width || !height) return;
  const ctx = context;
  ctx.clearRect(0, 0, width, height);
  const compact = width < 600;
  const cx = width * (compact ? 0.78 : 0.70);
  const cy = height * 0.485;
  const radius = Math.min(width, height) * (compact ? 0.40 : 0.355);
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.35);
  glow.addColorStop(0, 'rgba(255,255,255,.055)');
  glow.addColorStop(0.55, 'rgba(255,255,255,.018)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  drawGrid(cx, cy, radius);
  drawOrbits(cx, cy, radius);

  // Back-to-front ordering makes the sphere feel dimensional rather than flat.
  const visibleStars = stars.slice(0, Math.round((density / 100) * stars.length));
  const projectedStars = visibleStars
    .map((star) => ({ ...project(star, cx, cy, radius), star }))
    .sort((a, b) => a.z - b.z);
  for (const { x, y, z, scale, star } of projectedStars) {
    let px = x;
    let py = y;
    if (pointerActive) {
      const dx = px - pointer.x;
      const dy = py - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 105 && distance > 0) {
        const push = (1 - distance / 105) * 15;
        px += (dx / distance) * push;
        py += (dy / distance) * push;
      }
    }
    const front = z > 0;
    ctx.beginPath();
    ctx.arc(px, py, star.size * scale * (front ? 1 : 0.72), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${star.alpha * (front ? 0.82 : 0.28)})`;
    ctx.fill();
  }

  const projectedNodes = nodes.map((node) => project(node, cx, cy, radius));
  for (let index = 0; index < links.length; index++) {
    const [a, b] = links[index];
    const start = projectedNodes[a];
    const end = projectedNodes[b];
    if (start.z < -0.3 && end.z < -0.3) continue;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = `rgba(255,255,255,${mode === 'network' ? 0.34 : 0.16})`;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    if (mode !== 'still' && index % 3 === 0) {
      const t = (elapsed * 0.22 + index * 0.17) % 1;
      ctx.beginPath();
      ctx.arc(start.x + (end.x - start.x) * t, start.y + (end.y - start.y) * t, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.fill();
    }
  }
  projectedNodes.forEach((node, index) => {
    if (node.z < -0.25) return;
    const pulse = mode === 'still' ? 0 : Math.sin(elapsed * 1.4 + index) * 1.2;
    ctx.beginPath();
    ctx.arc(node.x, node.y, 3.2 + pulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(5,5,5,.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(node.x, node.y, 1.25, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
  });

  if (pointerActive) {
    const ring = 25 + Math.sin(elapsed * 2) * 2;
    const pointerGlow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 90);
    pointerGlow.addColorStop(0, 'rgba(255,255,255,.1)');
    pointerGlow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = pointerGlow;
    ctx.fillRect(pointer.x - 90, pointer.y - 90, 180, 180);
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, ring, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.65)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
  }
}

function loop(now: number) {
  frame = 0;
  if (!visible) return;
  // The field is decorative; cap it at roughly 30 fps to keep phones cool.
  if (!paused && previous && now - previous < 32) {
    frame = requestAnimationFrame(loop);
    return;
  }
  const delta = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
  previous = now;
  if (!paused) elapsed += delta;
  pointer.x += (target.x - pointer.x) * 0.14;
  pointer.y += (target.y - pointer.y) * 0.14;
  draw();
  if (!paused) frame = requestAnimationFrame(loop);
}
function start() {
  if (!frame && visible && !paused) frame = requestAnimationFrame(loop);
}
function resize() {
  if (!canvas || !context) return;
  const rect = canvas.getBoundingClientRect();
  width = Math.max(1, rect.width);
  height = Math.max(1, rect.height);
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw();
}

if (canvas) {
  context = canvas.getContext('2d');
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else if (frame) cancelAnimationFrame(frame);
    frame = 0;
  });
  visibility.observe(canvas);
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    target = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (!pointerActive || paused) pointer = { ...target };
    pointerActive = true;
    draw();
    start();
  });
  canvas.addEventListener('pointerleave', () => {
    pointerActive = false;
    draw();
  });
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-field-mode]')) {
    button.addEventListener('click', () => {
      mode = button.dataset.fieldMode as Mode;
      for (const other of document.querySelectorAll('[data-field-mode]'))
        other.setAttribute('aria-pressed', String(other === button));
      elapsed = 0;
      draw();
      start();
    });
  }
  const range = document.querySelector<HTMLInputElement>('[data-field-density]');
  range?.addEventListener('input', () => {
    density = Number(range.value);
    draw();
  });
  reduce.addEventListener('change', () => {
    paused = reduce.matches;
    if (status) status.textContent = paused ? 'STATIC' : 'ACTIVE';
    if (paused) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      draw();
    } else start();
  });
  resize();
}

export const field = {
  setPaused(value: boolean) {
    paused = value || reduce.matches;
    if (status) status.textContent = paused ? 'STATIC' : 'ACTIVE';
    if (paused) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      draw();
    } else start();
  },
};
