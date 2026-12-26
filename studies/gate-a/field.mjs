// One deterministic, depth-tested elevation map. Heights, paths and landmark
// positions are shared by the WebGL and Canvas renderers and the still.
const { sin, cos, exp } = Math;
const elevation = (x, z) =>
  0.09 * sin(9 * x + z * 4) * cos(z * 7 - x) +
  0.047 * cos(x * 15 + z * 11) +
  0.014 * sin(x * 35 + z * 25) +
  0.24 * exp(-6 * ((x - 0.42) ** 2 + (z + 0.54) ** 2));
function samples() {
  const data = [];
  for (let i = 0; i < 220; i++)
    for (let j = 0; j < 174; j++) {
      const x = i / 110 - 1,
        z = j / 87 - 1,
        height = elevation(x, z);
      const shade =
        0.15 + 0.35 * (height + 0.15) + 0.09 * cos(19 * z + 4 * x) + 0.09 * cos(37 * x - 5 * z);
      data.push(x, height, z, 0, shade);
    }
  for (let route = 1; route <= 2; route++)
    for (let i = 0; i <= 800; i++) {
      const u = i / 800;
      if (route === 2 && i % 28 > 16) continue;
      const x = -0.8 + u * 1.61,
        z = 0.18 - 0.38 * u + (route === 1 ? -0.6 : 0.73) * sin(Math.PI * u);
      const height = 0.24 + 0.14 * sin(u * 3.14) + 0.028 * cos(u * 13);
      data.push(x, height, z, route, 1);
      if ([0, 400, 800].includes(i)) {
        for (let j = 0; j < 52; j++) data.push(x, height - j * 0.006, z, 3, 0.55);
        data.push(x, height, z, 4, 1);
      }
    }
  return new Float32Array(data);
}
export function paint(ctx, points, step) {
  const w = ctx.canvas.width,
    h = ctx.canvas.height;
  const angle = -0.14 + 0.14 * step;
  ctx.fillStyle = '#101010';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < points.length; i += 5) {
    let [x, y, z, type, alpha] = points.subarray(i, i + 5);
    const a = x * cos(angle) - z * sin(angle),
      b = x * sin(angle) + z * cos(angle);
    const s = 1 / (1 - 0.11 * b);
    const px = (0.5 + a * 0.51 * s) * w,
      py = (0.57 + (0.39 * b - 0.56 * y) * s) * h;
    const d =
      ((type === 4 ? 12 : type === 3 ? 1 : type === 1 ? 3 : type === 2 ? 2 : 1.5) * w) / 800;
    ctx.globalAlpha = Math.min(1, Math.max(0.025, alpha));
    ctx.fillStyle = type === 1 && step > 0 ? '#ff5427' : type === 4 ? '#ff7945' : '#eee';
    ctx.fillRect(px - d / 2, py - d / 2, d, d);
  }
  ctx.globalAlpha = 1;
}
const vertex = `#version 300 es
in vec3 p;
in float kind;
in float lum;
out vec4 color;
uniform float stage;
uniform float size;
void main() {
  float theta=-.14+.14*stage;
  vec2 r=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*p.xz;
  float s=1.-.11*r.y;
  gl_Position=vec4(1.02*r.x,-.14*s-.78*r.y+1.12*p.y,-.45*r.y-.37*p.y,s);
  float seen=smoothstep(.15,.85,stage);
  float inspect=smoothstep(1.,2.,stage);
  gl_PointSize=max(1.,size*(kind==4.?12.:kind==3.?1.:kind==1.?3.+inspect*2.:kind==2.?2.:1.5));
  vec3 light=vec3(.94);
  vec3 orange=vec3(1.,.33,.15);
  if(kind==1.) light=mix(light,orange,seen);
  if(kind==4.) light=orange;
  color=vec4(light,kind==2.?1.-seen*.4:max(.03,lum));
}`;
const fragment = `#version 300 es
precision mediump float;
in vec4 color;
out vec4 pixel;
void main(){
 if(length(gl_PointCoord-.5)>.5)discard;
 pixel=color;
}`;
function gpu(gl, data) {
  const program = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const [name, length, offset] of [
    ['p', 3, 0],
    ['kind', 1, 12],
    ['lum', 1, 16],
  ]) {
    const index = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, length, gl.FLOAT, false, 20, offset);
  }
  gl.clearColor(0.063, 0.063, 0.063, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  const stage = gl.getUniformLocation(program, 'stage'),
    size = gl.getUniformLocation(program, 'size');
  return {
    draw(t) {
      const { width, height } = gl.canvas;
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(stage, t);
      gl.uniform1f(size, width / 800);
      gl.drawArrays(gl.POINTS, 0, data.length / 5);
    },
    stop() {
      gl.deleteBuffer(buf);
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}
export function still(canvas) {
  paint(canvas.getContext('2d'), samples(), 0);
}
export function mount(el) {
  if (!window.ResizeObserver || navigator.connection?.saveData || navigator.deviceMemory <= 2)
    return;
  const canvas = el.querySelector('canvas'),
    data = samples();
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return;
  let engine = gpu(gl, data);
  if (!engine) return;
  let active = false,
    lost = false,
    frame = 0,
    position = 0,
    target = 0;
  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function draw() {
    if (!active || lost || document.hidden) return;
    if (engine) engine.draw(position);
    else return;
    canvas.hidden = false;
  }
  function show(index) {
    cancel();
    target = index;
    if (!active || lost || document.hidden) return;
    if (!engine || position === target) {
      position = target;
      draw();
      return;
    }
    const from = position,
      start = performance.now();
    function tick(now) {
      if (!active || lost || document.hidden) return;
      const t = Math.max(0, Math.min(1, (now - start) / 670));
      position = from + (target - from) * (t * t * (3 - 2 * t));
      draw();
      frame = t < 1 ? requestAnimationFrame(tick) : 0;
    }
    frame = requestAnimationFrame(tick);
  }
  function resize() {
    cancel();
    if (!active || lost || document.hidden) return;
    const width = Math.min(1280, Math.ceil(el.clientWidth * Math.min(1.65, devicePixelRatio)));
    if (!width) return;
    canvas.width = width;
    canvas.height = Math.round(width / 1.76);
    position = target;
    draw();
  }
  const events = new AbortController();
  const observe = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    resize();
  });
  const ro = new ResizeObserver(resize);
  observe.observe(el);
  ro.observe(el);
  document.addEventListener('visibilitychange', resize, { signal: events.signal });
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      cancel();
      lost = true;
      canvas.hidden = true;
    },
    { signal: events.signal },
  );
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      lost = false;
      engine = gpu(gl, data);
      resize();
    },
    { signal: events.signal },
  );
  return {
    show,
    stop() {
      cancel();
      events.abort();
      ro.disconnect();
      observe.disconnect();
      engine?.stop();
      canvas.hidden = true;
      canvas.width = canvas.height = 0;
    },
  };
}
