// Keep page coordinates identical across comparisons. The orange leading edge
// belongs to the incoming copy, not to an animated connection between nodes.
const vertex = `#version 300 es
out vec2 page;
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
  page = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 page;
uniform sampler2D previousCopy, nextCopy;
uniform float edge;
out vec4 color;
void main() {
  // Sweep along the text baseline of the report, never splicing two
  // different words on the same line.
  float d = page.y - (page.x - 0.5) * 0.12 - edge;
  // A lift confined to the margin of the incoming sheet. At chapter stops
  // every pixel, including the small type, is sampled without distortion.
  if (d < -0.024) {
    color = texture(nextCopy, page);
  } else if (d > 0.055) {
    color = texture(previousCopy, page);
  } else {
    float fold = 1.0 - smoothstep(0.0, 0.024, abs(d));
    vec3 oldPage = texture(previousCopy, page).rgb;
    vec3 lifted = texture(nextCopy, page - vec2(0.0, 0.003 * fold)).rgb;
    float penumbra = 1.0 - smoothstep(0.0, 0.055, d);
    oldPage *= 1.0 - 0.48 * penumbra;
    lifted = mix(lifted, vec3(0.98), 0.23 * fold * fold);
    float aa = 0.5 / float(textureSize(previousCopy, 0).y);
    vec3 ink = mix(lifted, oldPage, smoothstep(-aa, aa, d));
    float bevel = 1.0 - smoothstep(0.00055, 0.0014, abs(d + 0.003));
    ink = mix(ink, vec3(0.96), 0.84 * bevel);
    float line = 1.0 - smoothstep(0.0014 - aa, 0.0014 + aa, abs(d));
    color = vec4(mix(ink, vec3(1.0, 0.329, 0.153), line), 1.0);
  }
}`;

type Page = { index: number; image: HTMLImageElement };
type Draw = (a: Page, b: Page, edge: number) => void;

function graphics(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  if (!program) throw new Error('No graphics program');
  const textures: WebGLTexture[] = [];
  const resident: number[] = [];
  function dispose() {
    gl.useProgram(null);
    textures.forEach((texture) => gl.deleteTexture(texture));
    gl.deleteProgram(program);
  }
  try {
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind);
      if (!shader) throw new Error('Shader unavailable');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error('Page comparison unavailable');
    gl.useProgram(program);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    const first = gl.getUniformLocation(program, 'previousCopy');
    const second = gl.getUniformLocation(program, 'nextCopy');
    const edgePosition = gl.getUniformLocation(program, 'edge');
    for (let slot = 0; slot < 2; slot++) {
      const texture = gl.createTexture();
      if (!texture) throw new Error('Texture unavailable');
      textures.push(texture);
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    // Adjacent pages always have opposite parity. Never re-upload on scroll.
    function slotFor({ index, image }: Page) {
      const slot = index % 2;
      if (resident[slot] !== index) {
        gl.activeTexture(gl.TEXTURE0 + slot);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        resident[slot] = index;
      }
      return slot;
    }
    const draw: Draw = (a, b, edge) => {
      gl.uniform1i(first, slotFor(a));
      gl.uniform1i(second, slotFor(b));
      gl.uniform1f(edgePosition, edge);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    return { draw, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}

function paper(canvas: HTMLCanvasElement) {
  const surface = canvas.getContext('2d', { alpha: false });
  if (!surface) throw new Error('No drawing surface');
  const { width, height } = canvas;
  const draw: Draw = (a, b, edge) => {
    surface.drawImage(a.image, 0, 0, width, height);
    if (a === b) return;
    const left = (edge - 0.06) * height;
    const right = (edge + 0.06) * height;
    surface.save();
    surface.beginPath();
    surface.moveTo(0, 0);
    surface.lineTo(width, 0);
    surface.lineTo(width, right);
    surface.lineTo(0, left);
    surface.clip();
    surface.drawImage(b.image, 0, 0, width, height);
    surface.restore();
    const slope = (right - left) / width;
    const length = (0.08 * height) / (1 + slope * slope);
    const start = left - 0.025 * height;
    const light = surface.createLinearGradient(0, start, -length * slope, start + length);
    light.addColorStop(0, 'rgba(255,255,255,0)');
    light.addColorStop(0.25, 'rgba(255,255,255,0.1)');
    light.addColorStop(0.28, '#dedede');
    light.addColorStop(0.29, '#ff5427');
    light.addColorStop(0.33, '#ff5427');
    light.addColorStop(0.34, 'rgba(0,0,0,0.46)');
    light.addColorStop(1, 'rgba(0,0,0,0)');
    surface.fillStyle = light;
    surface.fillRect(0, start, width, 0.2 * height);
  };
  return { draw, dispose() {} };
}

export function field(canvas: HTMLCanvasElement, width: number) {
  canvas.width = width;
  canvas.height = Math.round((width * 5) / 6);
  const gl =
    (navigator.hardwareConcurrency ?? 4) > 4 &&
    canvas.getContext('webgl2', {
      alpha: false,
      failIfMajorPerformanceCaveat: width <= 1200,
      antialias: false,
      depth: false,
      preserveDrawingBuffer: true,
    });
  const backend = gl ? graphics(gl) : paper(canvas);
  canvas.dataset.renderer = gl ? 'webgl2' : 'blend';

  // Only the visible pair is decoded. A late network response must never
  // repaint an older chapter, revive a disposed scene or wake an idle page.
  const pages = new Map<number, Page>();
  let live = true;
  let position = -1;
  let painted = -1;
  function forget(page: Page) {
    page.image.onload = page.image.onerror = null;
    pages.delete(page.index);
  }
  function load(index: number) {
    const existing = pages.get(index);
    if (existing) return existing;
    const image = new Image();
    const page = { index, image };
    pages.set(index, page);
    image.onload = () => {
      if (!live || position < 0 || document.hidden || document.querySelector('.menu[open]')) return;
      const bounds = canvas.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < innerHeight) paint();
    };
    image.onerror = () => {
      if (live) canvas.dispatchEvent(new Event('contextlost'));
    };
    image.src = '/art/study-' + index + (width < 750 ? '-small' : '') + '.webp';
    return page;
  }
  function paint() {
    const lo = Math.floor(position),
      hi = Math.ceil(position);
    for (const page of pages.values()) {
      if (page.index !== lo && page.index !== hi) forget(page);
    }
    if (painted === position) return;
    const a = load(lo),
      b = load(hi);
    const ready = (page: Page) => page.image.complete && page.image.naturalWidth > 0;
    // Keep the last complete drawing while the next copy is in transit.
    if (!ready(a) && !ready(b)) return;
    const visible = ready(a) ? (ready(b) ? position : lo) : hi;
    if (painted === visible) return;
    const left = visible === hi ? b : a;
    const right = visible === lo ? a : b;
    backend.draw(left, right, (visible % 1) * 1.24 - 0.12);
    painted = visible;
    canvas.dataset.frame = String(Math.round(visible));
  }
  return {
    prepare() {
      if (live && position < 0) load(0);
    },
    render(pose: number) {
      if (!live) return;
      position = Math.max(0, Math.min(3, pose));
      paint();
    },
    dispose() {
      live = false;
      pages.forEach(forget);
      backend.dispose();
      canvas.width = canvas.height = 0;
      delete canvas.dataset.renderer;
      delete canvas.dataset.frame;
    },
  };
}
