// Local lab only. Compare the real surface with a selective WebGL 2 point pass.
// No shader or fixture code is imported into the visitor bundle.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

function pointPass(canvas, count) {
  const layer = document.createElement('canvas');
  layer.width = layer.height = canvas.width;
  const gl = layer.getContext('webgl2', { depth: false, antialias: false });
  if (!gl) return;
  const program = gl.createProgram();
  function compile(type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  compile(
    gl.VERTEX_SHADER,
    `#version 300 es
  uniform float n, a, opening, turn, side, pass;
  out vec4 pigment;
  const vec3 palette[9]=vec3[9](
    vec3(101,32,13),vec3(147,48,22),vec3(199,52,11),vec3(222,65,20),vec3(255,80,32),
    vec3(255,106,40),vec3(255,137,66),vec3(255,188,123),vec3(255,234,215));
  void main() {
    float i=float(gl_VertexID), x=1.-(2.*i+1.)/n;
    float theta=2.39996323*i+a;
    vec2 yz=sqrt(1.-x*x)*vec2(cos(theta),sin(theta));
    bool front=yz.y>=0.;
    float rim=1.-abs(yz.y);
    float intensity=.42+.37*rim*rim-.2*yz.x-.048*x+.09*cos(13.*x);
    int ink=front ? int(clamp(floor(9.*intensity),1.,8.)) : (yz.x<-.5?3:1);
    pigment=vec4(palette[ink]/255.,front?1.:.48);
    vec2 v=vec2(x,yz.x)*(1.-opening*.33)+vec2(sign(x)*opening*.502,0.);
    float c=cos(turn),s=sin(turn);
    v=mat2(c,s,-s,c)*v-vec2(0.,.128*opening);
    gl_Position=vec4(v*vec2(2.,-2.)/3.55,front==(pass>.5)?0.:2.,1.);
    gl_PointSize=(front?1.84+.19*yz.y:1.21)*side/(3.55*sqrt(n));
  }`,
  );
  compile(
    gl.FRAGMENT_SHADER,
    `#version 300 es
  precision highp float;
  in vec4 pigment;
  out vec4 color;
  void main(){ color=vec4(pigment.rgb*pigment.a,pigment.a); }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const set = (name) => {
    const id = gl.getUniformLocation(program, name);
    return (value) => gl.uniform1f(id, value);
  };
  set('side')(canvas.width);
  set('n')(count);
  const angle = set('a'),
    open = set('opening'),
    turn = set('turn'),
    pass = set('pass');
  return {
    gl,
    draw(ctx, a, t, tilt) {
      if (gl.isContextLost()) return false;
      gl.clear(gl.COLOR_BUFFER_BIT);
      angle(a);
      open(t);
      turn(-0.28 + 0.22 * t + tilt * (1 - 0.7 * t));
      for (let i = 0; i < 2; i++) {
        pass(i);
        gl.drawArrays(gl.POINTS, 0, count);
      }
      ctx.save();
      ctx.resetTransform();
      ctx.globalAlpha = 1;
      ctx.drawImage(layer, 0, 0);
      ctx.restore();
      return true;
    },
  };
}

// Inject only at the point pass, preserving the 2D signal, inference and boundary paths.
// Both programs still carry the Canvas fallback and are built from the same local source.
const source = stripTypeScriptTypes(readFileSync('src/scripts/surface.ts', 'utf8')).replace(
  'export function',
  'function',
);
const start = source.indexOf('// Draw the rear hemisphere');
const end = source.indexOf('ctx.globalAlpha = 1;', start);
assert.ok(start > 0 && end > start);
const hybrid =
  pointPass.toString() +
  '\n' +
  source.slice(0, start) +
  'if (!window.gpu?.draw(ctx,angle,opening,tilt)) {' +
  source.slice(start, end) +
  '}' +
  source.slice(end);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const data = {
  browser: browser.version(),
  sourceGzipBytes: { canvas: gzipSync(source).length, hybrid: gzipSync(hybrid).length },
  samples: [],
};
try {
  for (const [side, count] of [
    [640, 2900],
    [900, 4800],
  ]) {
    for (const mode of ['canvas', 'hybrid', 'hybrid', 'canvas']) {
      const page = await browser.newPage({ viewport: { width: 960, height: 960 } });
      await page.addScriptTag({ content: mode === 'canvas' ? source : hybrid });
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
      const sample = await page.evaluate(
        async ({ mode, count, side }) => {
          const canvas = document.body.appendChild(document.createElement('canvas'));
          document.body.style.background = 'black';
          canvas.width = canvas.height = side;
          const raf = () => new Promise((resolve) => requestAnimationFrame(resolve));
          const init = performance.now();
          const gpu = mode === 'hybrid' ? pointPass(canvas, count) : undefined;
          if (gpu) Object.assign(window, { gpu });
          if (mode === 'hybrid' && !gpu) return { unavailable: true };
          const draw = surface(canvas, count);
          draw(0, 0, 0);
          const firstSubmit = performance.now() - init;
          const gl = gpu?.gl;
          const info = gl?.getExtension('WEBGL_debug_renderer_info');
          const renderer = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : undefined;
          const frames = [],
            submits = [];
          await raf();
          const start = await window.counters();
          let last = await raf();
          for (let i = 1; i <= 96; i++) {
            const t = 0.5 - 0.5 * Math.cos((i * Math.PI) / 24);
            const before = performance.now();
            draw(0.74 * t, t, 0);
            submits.push(performance.now() - before);
            const now = await raf();
            frames.push(now - last);
            last = now;
          }
          const end = await window.counters();
          // Readback is deliberately outside the timed loop. Require visible pixels on both sides.
          const check = () => {
            draw(0.74, 1, 0);
            const ctx = canvas.getContext('2d');
            const { data } = ctx.getImageData(0, 0, side, side);
            const sides = [0, 0];
            for (let i = 0; i < data.length; i += 4)
              if (data[i] > 128 && data[i + 3] > 128) sides[Number((i / 4) % side >= side / 2)]++;
            if (Math.min(...sides) < side) throw Error('No visible hemisphere');
            return sides;
          };
          const pixels = check();
          let fallback;
          const loss = gl?.getExtension('WEBGL_lose_context');
          if (loss) {
            loss.loseContext();
            await raf();
            if (!gl.isContextLost()) throw Error('Context loss missing');
            fallback = check();
          }
          function percentile(list, p) {
            return +list.sort((a, b) => a - b)[Math.floor(list.length * p)].toFixed(2);
          }
          return {
            renderer,
            taskMs: +((end.TaskDuration - start.TaskDuration) * 1000).toFixed(2),
            wallMs: +((end.Timestamp - start.Timestamp) * 1000).toFixed(2),
            endHeapKiB: Math.round(end.JSHeapUsedSize / 1024),
            initAndFirstSubmitMs: +firstSubmit.toFixed(2),
            medianSubmitMs: percentile(submits, 0.5),
            p95SubmitMs: percentile(submits, 0.95),
            p95IntervalMs: percentile(frames, 0.95),
            over50ms: frames.filter((t) => t > 50).length,
            pixels,
            fallback,
          };
        },
        { mode, count, side },
      );
      if (sample.fallback)
        assert.deepEqual(
          sample.fallback,
          data.samples.find((s) => s.side === side && s.mode === 'canvas').pixels,
        );
      data.samples.push({ mode, count, side, ...sample });
      await page.close();
    }
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify(data, null, 2));
