// Local comparison. Neither renderer passes pixels through the other. Each
// presents directly to one visible canvas. No shader is in the visitor bundle.
// node scripts/graphics.mjs [--images /path/outside/project] [--smoke]
import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, relative, join } from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

function instrument(canvas, count) {
  const gl = canvas.getContext('webgl2', { depth: false, antialias: false });
  if (!gl) return null;
  let program, pose, pulse;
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
      uniform float samples, widthPx, burst;
      uniform vec4 motion;
      out vec4 ink;
      const float tau=6.283185307;
      const vec3 copper=vec3(1.,.24,.057), silver=vec3(1.,.92,.84);
      mat2 rotateBy(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main(){
        float i=float(gl_VertexID), angle=motion.x, aperture=motion.y;
        vec3 p;
        float diameter;
        if (i<samples) {
          // A golden-angle spiral on the unit sphere. Split in camera
          // space, then tip each rim outwards to expose the four planes.
          float y=(2.*i+1.)/samples-1.;
          float a=i*2.39996323+angle;
          vec2 radial=sqrt(1.-y*y)*vec2(cos(a),sin(a));
          vec3 u=vec3(radial.x,y,radial.y);
          u.yz=rotateBy(motion.z)*u.yz;
          float end=sign(u.x);
          u.xz=rotateBy(end*aperture*.28)*u.xz;
          float noise=fract(71.37*sin(i*4.58));
          float impulse=burst*(.07+.26*noise);
          float edge=1.-abs(u.z);
          float key=clamp(.17-.2*u.x+.29*u.y+.75*edge*edge+.28*noise,0.,1.);
          vec3 base=mix(vec3(.35,.043,.007),copper,smoothstep(.01,.71,key));
          ink=vec4(mix(base,silver,smoothstep(.71,1.,key)),u.z<0.?.31:.97);
          p=u*(mix(.321,.153,aperture)+impulse);
          p.x+=end*.29*aperture;
          diameter=widthPx*(.72+.23*u.z+.20*noise)*(1.-aperture*.39)/sqrt(samples);
        } else {
          // Four levels, each drawn as a rim, a broken inner trace,
          // fan spokes and a short connecting column.
          float k=i-samples, layer=floor(k/384.), slot=mod(k,384.);
          float selected=max(0.,1.-abs(motion.w-layer));
          float r=.149*(.88+.12*selected);
          float a=slot*tau/196.;
          if(slot>=196.) {
            a=(slot-196.)*tau/96.+angle;
            r*=slot<292.?.71:mod(slot,8.)/9.;
            if(slot>=292.) a=floor((slot-292.)/8.)*tau/10.+angle;
          }
          vec2 track=r*vec2(cos(a),sin(a));
          p=vec3(track.x,.15-.1*layer+.30*track.y,track.y);
          if(slot>=372.) {
            p=vec3(0.,.15-.1*layer-(layer<3.?mod(slot,12.)/120.:0.),0.);
          }
          p.xy=rotateBy(motion.z*.55)*p.xy;
          p*=aperture;
          ink=vec4(mix(silver,copper,selected),aperture*(slot<196.?.71:slot<372.?.43:1.));
          diameter=widthPx*(.0029+.0021*selected);
        }
        float zoom=1.15/(1.15-p.z);
        gl_Position=vec4(p.xy*zoom*2.,0.,1.);
        gl_PointSize=max(1.,diameter*zoom);
      }`,
    );
    attach(
      gl.FRAGMENT_SHADER,
      `#version 300 es
      precision highp float;
      in vec4 ink;
      out vec4 pixel;
      void main(){
        float d=length(gl_PointCoord-.5);
        float a=ink.a*(1.-smoothstep(.31,.5,d));
        pixel=vec4(ink.rgb*a,a);
      }`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(gl.getUniformLocation(program, 'samples'), count);
    gl.uniform1f(gl.getUniformLocation(program, 'widthPx'), canvas.width);
    pose = gl.getUniformLocation(program, 'motion');
    pulse = gl.getUniformLocation(program, 'burst');
  }
  install();
  return {
    gl,
    install,
    draw(angle, aperture, tilt, layer, burst) {
      if (gl.isContextLost()) return false;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(pose, angle, aperture, tilt, layer);
      gl.uniform1f(pulse, burst);
      gl.drawArrays(gl.POINTS, 0, count + (aperture > 0 ? 1536 : 0));
      return true;
    },
    dispose() {
      gl.useProgram(null);
      gl.deleteProgram(program);
      if (gl.isProgram(program)) throw Error('Program retained');
    },
  };
}

async function trial({ mode, side, count, code, smoke, save }) {
  const canvas = document.body.appendChild(document.createElement('canvas'));
  document.body.style.cssText = 'margin:0;background:black';
  canvas.width = canvas.height = side;
  const raf = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const factory =
    mode === 'canvas'
      ? (await import('data:text/javascript,' + encodeURIComponent(code))).surface
      : window.instrument;
  const t0 = performance.now();
  const app = factory(canvas, count);
  if (!app) return { unavailable: true };
  const gl = app.gl;
  const draw = gl ? app.draw : app;
  draw(0, 0, 0, 0, 0);
  const initAndFirstSubmitMs = performance.now() - t0;
  const ext = gl?.getExtension('WEBGL_debug_renderer_info');
  const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : undefined;
  await raf();
  await raf();
  const start = await window.counters();
  const frames = [],
    submits = [];
  let last = await raf();
  for (let i = 1; i <= (smoke ? 4 : 96); i++) {
    const t = (i % 48) / 48;
    const angle = i * 0.037;
    const split = 0.5 - 0.5 * Math.cos(t * 2 * Math.PI);
    const burst = t < 0.18 ? 0.65 * Math.sin((Math.PI * t) / 0.18) : 0;
    const tilt = 0.18 * Math.cos(angle);
    const layer = Math.floor(i / 12) % 4;
    const before = performance.now();
    draw(angle, split, tilt, layer, burst);
    submits.push(performance.now() - before);
    const now = await raf();
    frames.push(now - last);
    last = now;
  }
  const end = await window.counters();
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
      if (rgba[p] > 48 && rgba[p + 3] > 48) lit[x < 0.32 ? 0 : x > 0.68 ? 2 : 1]++;
    }
    if (Math.min(...lit) < 30) throw Error('Missing region in ' + mode + ' ' + label);
    return lit;
  };
  const closed = inspect('closed', 0);
  const opened = inspect('opened', 1);
  let restored;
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
    app.install();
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
  sourceGzipBytes: { canvas: gzipSync(source).length, webgl2: gzipSync(shader).length },
  samples: [],
};
try {
  for (const [side, count] of [
    [640, 2450],
    [896, 4000],
  ]) {
    const order = smoke ? ['canvas', 'webgl2'] : ['canvas', 'webgl2', 'webgl2', 'canvas'];
    for (const [index, mode] of order.entries()) {
      const save = !!directory && index < 2;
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
      if (save && images)
        for (const [state, bytes] of Object.entries(images)) {
          writeFileSync(
            join(directory, mode + '-' + side + '-' + state + '.png'),
            Buffer.from(bytes, 'base64'),
          );
        }
      data.samples.push({ side, count, mode, ...result });
      await page.close();
    }
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify(data, null, 2));
