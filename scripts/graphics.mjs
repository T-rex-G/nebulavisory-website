// Local comparison. Neither renderer passes pixels through the other. Each
// presents directly to one visible canvas. No shader is in the visitor bundle.
// node scripts/graphics.mjs [--images /path/outside/project] [--smoke]
import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, relative, join } from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

// One point sprite per grain, the same camera, same radius quantisation,
// same 512-entry colour ramp. No framebuffer passes, no image uploads.
function instrument(canvas, count, lib) {
  const gl = canvas.getContext('webgl2', { depth: false, antialias: false });
  if (!gl) return null;
  const { pose, output } = lib.projection(canvas.width, count);
  let program, buffer, texture;
  function install() {
    program = gl.createProgram();
    function attach(kind, text) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(
      gl.VERTEX_SHADER,
      `#version 300 es
      layout(location=0) in vec4 grain;
      uniform float side;
      flat out vec2 center;
      flat out float radius;
      flat out float energy;
      void main(){
        radius=clamp(floor(grain.z+.5),2.,9.)*.5;
        center=(floor(grain.xy*4.)+.5)*.25; vec2 p=center; center.y=side-center.y;
        gl_Position=vec4((2.*p/side-1.)*vec2(1.,-1.),0.,1.);
        gl_PointSize=2.*radius+1.;
        energy=grain.w;
      }`,
    );
    attach(
      gl.FRAGMENT_SHADER,
      `#version 300 es
      precision highp float;
      uniform highp sampler2D palette;
      flat in vec2 center;
      flat in float radius;
      flat in float energy;
      out vec4 color;
      void main(){
        vec2 uv=(gl_FragCoord.xy-center)/radius; float f=max(0.,1.-dot(uv,uv));
        int v=int(abs(energy)*255.*f*(1.5-.5*f));
        vec4 pixel=texelFetch(palette,ivec2(v,energy<0.?1:0),0);
        color=vec4(pixel.rgb*pixel.a,pixel.a);
      }`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.uniform1f(gl.getUniformLocation(program, 'side'), canvas.width);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, output.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, lib.palette());
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
  }
  install();
  return {
    gl,
    install,
    draw(a, b, c, d, e, f, g, h, i, j) {
      if (gl.isContextLost()) return false;
      const n = pose(a, b, c, d, e, f, g, h, i, j);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, output, 0, n);
      gl.drawArrays(gl.POINTS, 0, n / 4);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}

async function trial({ mode, side, count, code, smoke, save }) {
  const canvas = document.body.appendChild(document.createElement('canvas'));
  document.body.style.cssText = 'margin:0;background:black';
  canvas.width = canvas.height = side;
  const raf = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const lib = await import('data:text/javascript,' + encodeURIComponent(code));
  const factory = mode === 'canvas' ? lib.surface : window.instrument;
  const t0 = performance.now();
  const app = factory(canvas, count, lib);
  if (!app) return { unavailable: true };
  const gl = app.gl;
  const draw = gl ? app.draw : app;
  draw(0, 0, 0, 0, 0);
  const initAndFirstSubmitMs = performance.now() - t0;
  const ext = gl?.getExtension('WEBGL_debug_renderer_info');
  const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : undefined;
  await raf();
  await raf();
  const firstTwoFramesMs = performance.now() - t0;
  // A discrete synthetic input schedules one draw. Observe the first rAF
  // after submission, not a claim of display latency.
  const clicked = performance.now();
  canvas.addEventListener('click', () => requestAnimationFrame(() => draw(0.3, 0.4, 0.1, 0, 0.4)), {
    once: true,
  });
  canvas.click();
  await raf();
  await raf();
  const clickTwoFramesMs = performance.now() - clicked;
  const start = await window.counters();
  const frames = [],
    submits = [];
  let last = await raf();
  for (let i = 1; i <= (smoke ? 4 : 96); i++) {
    const t = (i % 48) / 48;
    const angle = i * 0.037;
    const split = Math.min(1, 1.85 * (0.5 - 0.5 * Math.cos(t * 2 * Math.PI)));
    const burst = t < 0.18 ? 0.65 * Math.sin((Math.PI * t) / 0.18) : 0;
    const tilt = 0.18 * Math.cos(angle);
    const layer = Math.floor(i / 8) % 4;
    const before = performance.now();
    draw(angle, split, tilt, layer, burst, 0.35, -0.25, 0.4, (i % 12) / 12, 0.8);
    submits.push(performance.now() - before);
    const now = await raf();
    frames.push(now - last);
    last = now;
  }
  const end = await window.counters();
  await new Promise((resolve) => setTimeout(resolve, 400));
  const idle = await window.counters();
  // Both screenshots and readbacks are outside the timed loop. Require content
  // at both outer cuts and in the central stack on either renderer.
  const images = {};
  const inspect = (label, open) => {
    draw(1.1, open, 0.07, 2, 0);
    if (save) images[label] = canvas.toDataURL().split(',')[1];
    const rgba = gl
      ? new Uint8Array(side * side * 4)
      : canvas.getContext('2d').getImageData(0, 0, side, side).data;
    if (gl) gl.readPixels(0, 0, side, side, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    const lit = [0, 0, 0];
    for (let p = 0; p < rgba.length; p += 4) {
      const x = ((p / 4) % side) / side;
      const red = gl ? rgba[p] : Math.round((rgba[p] * rgba[p + 3]) / 255);
      if (red > 48 && rgba[p + 3] > 48) lit[x < 0.32 ? 0 : x > 0.68 ? 2 : 1]++;
    }
    if (Math.min(...lit) < 30) throw Error('Missing region in ' + mode + ' ' + label);
    return lit;
  };
  const closed = inspect('closed', 0);
  const split = inspect('split', 0.53);
  const opened = inspect('opened', 1);
  let restored, rebuildMs;
  const loss = gl?.getExtension('WEBGL_lose_context');
  if (loss) {
    const event = (name) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Missing ' + name)), 5000);
        canvas.addEventListener(
          name,
          (e) => {
            e.preventDefault();
            clearTimeout(timer);
            resolve();
          },
          { once: true },
        );
      });
    const lost = event('webglcontextlost');
    loss.loseContext();
    await lost;
    if (!gl.isContextLost() || draw(0, 0, 0, 0, 0) !== false) throw Error('Did not suspend draw');
    await raf();
    const ready = event('webglcontextrestored');
    loss.restoreContext();
    await ready;
    const rebuild = performance.now();
    app.install();
    draw(1.1, 1, 0.07, 2, 0);
    rebuildMs = performance.now() - rebuild;
    restored = inspect('restored', 1);
  }
  if (gl) app.dispose();
  canvas.width = canvas.height = 0;
  canvas.remove();
  const rounded = (x) => +x.toFixed(2);
  const quantile = (xs, q) => rounded(xs.sort((a, b) => a - b)[Math.floor(xs.length * q)]);
  const taskMs = 1000 * (end.TaskDuration - start.TaskDuration);
  const wallMs = 1000 * (end.Timestamp - start.Timestamp);
  return {
    renderer,
    initAndFirstSubmitMs: rounded(initAndFirstSubmitMs),
    firstTwoFramesMs: rounded(firstTwoFramesMs),
    clickTwoFramesMs: rounded(clickTwoFramesMs),
    rebuildMs: rebuildMs === undefined ? undefined : rounded(rebuildMs),
    idle400msTaskMs: rounded(1000 * (idle.TaskDuration - end.TaskDuration)),
    taskMs: rounded(taskMs),
    wallMs: rounded(wallMs),
    taskPercent: rounded((100 * taskMs) / wallMs),
    startHeapKiB: Math.round(start.JSHeapUsedSize / 1024),
    endHeapKiB: Math.round(end.JSHeapUsedSize / 1024),
    medianSubmitMs: quantile(submits, 0.5),
    p95SubmitMs: quantile(submits, 0.95),
    p95IntervalMs: quantile(frames, 0.95),
    over50ms: frames.filter((t) => t > 50).length,
    closed,
    split,
    opened,
    restored,
    released: canvas.width === 0 && !canvas.isConnected,
    images,
  };
}

const source = stripTypeScriptTypes(readFileSync('src/scripts/surface.ts', 'utf8'));
const shader = instrument.toString();
const smoke = process.argv.includes('--smoke');
const arg = process.argv.indexOf('--images');
const directory = arg < 0 ? null : resolve(process.argv[arg + 1]);
if (directory) {
  assert.ok(
    relative(process.cwd(), directory).startsWith('../'),
    'Keep lab images outside the repository',
  );
  mkdirSync(directory, { recursive: true });
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const data = {
  browser: browser.version(),
  smoke,
  frames: smoke ? 4 : 96,
  sourceGzipBytes: {
    canvas: gzipSync(source).length,
    webgl2: gzipSync(
      source
        .split('export function surface(')[0]
        .replace(/function stamps[\s\S]*?(?=export function palette)/, '') + shader,
    ).length,
  },
  samples: [],
  comparison: [],
};
try {
  for (const [side, count] of [
    [640, 2450],
    [896, 4000],
  ]) {
    const comparison = {};
    const order = smoke ? ['canvas', 'webgl2'] : ['canvas', 'webgl2', 'webgl2', 'canvas'];
    for (const [index, mode] of order.entries()) {
      const save = index < 2;
      const page = await browser.newPage({ viewport: { width: side, height: side } });
      if (mode === 'webgl2') await page.addScriptTag({ content: shader });
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Performance.enable');
      await page.exposeFunction('counters', async () =>
        Object.fromEntries(
          (await cdp.send('Performance.getMetrics')).metrics.map(({ name, value }) => [
            name,
            value,
          ]),
        ),
      );
      const { images, ...result } = await page.evaluate(trial, {
        mode,
        side,
        count,
        code: source,
        smoke,
        save,
      });
      if (result.restored) assert.deepEqual(result.restored, result.opened);
      if (!result.unavailable) assert.ok(result.released);
      if (save && images) comparison[mode] = images;
      if (directory && save && images)
        for (const [state, bytes] of Object.entries(images)) {
          writeFileSync(
            join(directory, mode + '-' + side + '-' + state + '.png'),
            Buffer.from(bytes, 'base64'),
          );
        }
      data.samples.push({ side, count, mode, ...result });
      await page.close();
    }
    // Decode outside the browser measurements. Compare premultiplied
    // colour on the union of visible artwork pixels, excluding empty space.
    if (comparison.webgl2 && comparison.canvas) {
      const { default: sharp } = await import('sharp');
      for (const phase of ['closed', 'split', 'opened']) {
        const rgb = (mode) =>
          sharp(Buffer.from(comparison[mode][phase], 'base64'))
            .flatten({ background: '#000' })
            .raw()
            .toBuffer();
        const a = await rgb('canvas'),
          b = await rgb('webgl2');
        let sum = 0,
          pixels = 0;
        for (let i = 0; i < a.length; i += 3) {
          if (!a[i] && !b[i]) continue;
          pixels++;
          for (let k = i; k < i + 3; k++) sum += Math.abs(a[k] - b[k]);
        }
        const meanDifference = sum / (3 * pixels);
        assert.ok(meanDifference < 4, 'Renderer appearance mismatch in ' + phase);
        data.comparison.push({
          side,
          phase,
          pixels,
          meanAbsoluteChannelErrorOnBlack: +meanDifference.toFixed(4),
        });
      }
    }
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify(data, null, 2));
