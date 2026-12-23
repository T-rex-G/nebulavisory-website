// The plate renderer and the scroll light both sample the same continuous filament.
// Coordinates use a 1440 × 1200 exposure with extra room at the edges for camera travel.
const ease = (u: number) => 1 / (1 + Math.exp(-u));
export function filament(scene: number, t: number) {
  const spine = 648 - 190 * Math.sin(t * 5.6 - 1.25);
  switch (scene) {
    case 0:
      return 860 - 515 * ease((t - 0.48) * 10) + 48 * Math.sin(10 * t);
    case 1:
      return 606 + 66 * Math.sin(8 * t) - 324 * ease((t - 0.47) * 24);
    case 2:
      return 722 - 135 * ease((t - 0.38) * 14) + 48 * Math.sin(t * 6);
    default:
      return spine + 362 * Math.exp(-(((t - 0.55) * 6) ** 2));
  }
}
export const ends = [1, 0.763, 0.601, 1];

// Playback. Only the selected exposure and its immediate transition need decoding.
// No ticking clock. The optical position is a reversible function of scroll.
export function field(canvas: HTMLCanvasElement, width: number, invalidate: () => void) {
  const c = canvas.getContext('2d')!;
  // Keep decoded images of the material off the moving light surface.
  // The browser can composite each exposure without scaling and painting
  // a million opaque pixels back into a canvas at every scroll sample.
  const plates = new Map<number, HTMLImageElement>();
  const mount = document.createElement('div');
  mount.className = 'exposures';
  canvas.before(mount);
  const offsets = Float32Array.from({ length: 62 }, (_, j) => Math.sin(j * 0.48) * j * 0.24);
  const rows = new Float32Array(91);
  let previousZoom = 0;
  canvas.width = width;
  canvas.height = Math.round((width * 5) / 6);
  function request(i: number) {
    const prior = plates.get(i);
    if (prior) return prior;
    const image = new Image();
    plates.set(i, image);
    image.alt = '';
    image.style.zIndex = String(i);
    image.hidden = true;
    mount.append(image);
    image.decoding = 'async';
    image.onload = invalidate;
    image.src = '/art/study-' + i + (width < 800 ? '-small' : '') + '.webp';
    return image;
  }
  function expose(i: number, next: number, mix: number, zoom: number) {
    const first = request(i);
    if (mix > 0) request(next);
    for (const [j, image] of plates) {
      const visible = !!image.naturalWidth && (i === j || (j === next && mix > 0));
      if (image.hidden === visible) image.hidden = !visible;
      if (!visible) continue;
      const alpha = j === i || !first.naturalWidth ? '1' : mix.toFixed(3);
      if (image.style.opacity !== alpha) image.style.opacity = alpha;
    }
    if (zoom !== previousZoom) {
      mount.style.setProperty('--depth', zoom.toFixed(4));
      previousZoom = zoom;
    }
  }
  function render(pose: number, travel: number) {
    const idx = Math.max(0, Math.floor(pose)),
      next = Math.min(idx + 1, 3);
    const mix = Math.max(0, pose - idx);
    const scale = width / 1440;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, 1440, 1200);
    const focus = 1 + Math.max(0, -pose) * 0.25 + Math.sin(mix * Math.PI) ** 2 * 0.094;
    expose(idx, next, mix, focus);
    const scene = Math.round(Math.max(0, pose));
    const loaded = request(scene).naturalWidth > 0;
    if (loaded && scene < 3 && travel > 0.52) request(scene + 1);
    if (!loaded) delete canvas.dataset.frame;
    else if (canvas.dataset.frame !== String(scene)) canvas.dataset.frame = String(scene);
    const edge = ends[idx] + (ends[next] - ends[idx]) * mix;
    const y = (t: number) => filament(idx, t) * (1 - mix) + filament(next, t) * mix;
    c.translate(720, 600);
    c.scale(focus, focus);
    c.translate(-720, -600);
    // A bundle contracts onto the new evidence path as the two focal planes separate.
    const wave = Math.sin(mix * Math.PI) ** 2;
    c.globalCompositeOperation = 'lighter';
    if (wave > 0.01 || !loaded) {
      for (let n = 0; n <= 90; n++) rows[n] = y((n * edge) / 90);
      for (let j = -12; j <= 12; j++) {
        c.lineWidth = j === 0 ? 4 : 1.1;
        c.strokeStyle = j === 0 ? '#ff5427' : '#aaa';
        c.globalAlpha = (j === 0 ? 0.98 : 0.41) * (loaded ? wave : 1);
        c.beginPath();
        for (let n = 0; n <= 90; n++) {
          const t = (n * edge) / 90;
          c.lineTo(
            t * 1440,
            rows[n] + j * 8 * Math.sin(t * 10 - mix * 4 + j * 0.036) * (loaded ? wave : 1),
          );
        }
        c.stroke();
      }
    }
    // Fade the travelling inspection light across cuts. Its end is the limit of the observation.
    const x = Math.min(edge, (0.16 + travel * 0.94) * edge);
    c.globalAlpha = 1 - wave;
    const g = c.createRadialGradient(x * 1440, y(x), 0, x * 1440, y(x), 98);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.12, '#ff9863');
    g.addColorStop(0.46, '#ff542746');
    g.addColorStop(1, '#ff542700');
    c.fillStyle = g;
    c.fillRect(x * 1440 - 99, y(x) - 99, 198, 198);
    c.fillStyle = '#fff';
    for (let j = 0; j < 62; j++) {
      const t = x - j * 0.0024;
      c.globalAlpha = (1 - wave) * (1 - j / 62);
      c.fillRect(1440 * t - 3, y(t) + offsets[j] - 3, 6, 6);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }
  function dispose() {
    for (const image of plates.values()) image.onload = null;
    plates.clear();
    mount.remove();
    canvas.width = canvas.height = 0;
    delete canvas.dataset.frame;
  }
  return { render, prepare: () => request(0), dispose };
}
