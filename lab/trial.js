// Local experiments only. No downloaded component sources.
gsap.registerPlugin(SplitText);
const paths = Array.from({ length: 42 }, (_, i) => {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('stroke', i === 12 ? '#ff491e' : 'white');
  p.setAttribute('stroke-width', i === 12 ? 2 : 0.5);
  document.querySelector('svg').append(p);
  return p;
});
const [field, shader] = document.querySelectorAll('canvas');
const ctx = field.getContext('2d');
const gl = shader.getContext('webgl');
let timer;
if (gl) {
  const program = gl.createProgram();
  function compile(type, src) {
    const part = gl.createShader(type);
    gl.shaderSource(part, src);
    gl.compileShader(part);
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part));
    gl.attachShader(program, part);
    gl.deleteShader(part);
  }
  compile(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}');
  compile(
    gl.FRAGMENT_SHADER,
    `precision mediump float; uniform float t;
 void main(){
 vec2 uv=(gl_FragCoord.xy-vec2(250.,125.))/125.;
 float r=length(uv), a=atan(uv.y,uv.x);
 float n=.5+.5*cos(2.*a+sin(56.*a+10.*r+t*4.));
 float z=abs(r-.65+.1*n);
 gl_FragColor=vec4(vec3(.07+.88*exp(-9.*z)*(.5+.5*cos(140.*z+6.*t))),1.);
 }`,
  );
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  timer = gl.getUniformLocation(program, 't');
} else document.querySelectorAll('label')[3].textContent = '04 / WebGL unavailable';
const state = { t: 0 };
let focus = 220;
function draw() {
  const t = state.t;
  paths.forEach((p, i) => {
    const angle = i * 0.08 + t;
    p.setAttribute(
      'd',
      `M0 ${50 + i * 3} C200 ${-50 + 160 * Math.cos(angle)} 300 ${300 + 144 * Math.sin(angle)} 500 ${190 - i * 2}`,
    );
  });
  ctx.clearRect(0, 0, 500, 250);
  ctx.fillStyle = '#bdffdd';
  ctx.font = '9px monospace';
  for (let x = 0; x < 500; x += 6)
    for (let y = 0; y < 250; y += 6) {
      const r = Math.hypot(x - 250, y - 125);
      const v = 0.5 + 0.5 * Math.cos(0.1 * r + 5 * Math.sin(x * 0.025 + t) + t);
      if (x < focus) ctx.fillText(' .:o#'[Math.floor(v * 4.99)], x, y);
      else ctx.fillRect(x, y, 5 * v, 5 * v);
    }
  if (gl) {
    gl.uniform1f(timer, t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
field.onpointermove = (e) => {
  focus = (e.offsetX * 500) / field.clientWidth;
  draw();
};
const split = SplitText.create('h2', { type: 'chars' });
const sequence = gsap
  .timeline({ paused: true })
  .from(split.chars, { yPercent: 115, duration: 0.8, stagger: 0.04, ease: 'expo.out' })
  .to(state, { t: Math.PI * 2, ease: 'none', duration: 4, onUpdate: draw }, 0);
draw();
document.querySelector('button').onclick = () => sequence.restart();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) sequence.play();
else sequence.progress(1);
