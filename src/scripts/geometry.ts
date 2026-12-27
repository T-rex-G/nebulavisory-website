// One strand per possible copy of the field. Branches share the source,
// separate at the formatter and pass through the same policy plane.
// Generate vertices by ID so scrolling only changes four scalar uniforms.
const vertex = `#version 300 es
precision highp float;
uniform vec4 state;
out vec3 ink;
const float tau = 6.2831853;
float noise1(uint n) {
  n ^= n >> 16u; n *= 0x7feb352du; n ^= n >> 15u;
  return float(n & 65535u) / 65536.;
}
void main() {
  float pose=state.x, travel=state.y;
  float iris=clamp(-pose,0.,1.), proof=clamp(pose,0.,1.);
  float hold=clamp(pose-1.,0.,1.), change=clamp(pose-2.,0.,1.);
  int id=gl_VertexID;
  float rnd=noise1(uint(id+1));
  float signal=0., power=1., size=1.85;
  vec3 p;
  if(id<49152) {
    // A curling bundle of filaments, viewed nearly edge-on at the split.
    int lane=id/384;
    float t=(float(id%384)+rnd)/384.;
    float side=lane<64?1.:-1.;
    float f=float(lane%64)/63.;
    float edge=noise1(uint(lane+1));
    float open=smoothstep(.30,.88,t);
    float a=t*tau;
    float bend=sin(a*.5);
    float twist=(f-.5)*4.55+1.7*cos(a+proof*1.5)+side*open*1.4;
    float r=(.036+.114*pow(abs(sin(a+.1)),2.))*bend*(.65+.55*edge);
    float light=cos(twist);
    float core=lane%16==0?1.:0.;
    r*=1.-core*.88;
    p=vec3(.78*t-.39,
      .218*side*open+.092*sin(a)*bend+.058*sin(a*2.)*bend,
      .143*bend*sin(a+1.1));
    p+=r*vec3(.68*light, sin(twist),light);
    // Roll through the evidence while the endpoints remain registered.
    float angle=bend*(1.36*proof-.96*hold+.85*change);
    p.yz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p.yz;
    if(side>0.) {
      float boundary=smoothstep(.645,.66,t);
      float u=max(0.,(t-.65)/.35);
      vec3 back=vec3(.111-.24*(1.-cos(3.14159*u))*.5,
        .18+.107*sin(3.14159*u)+.038*u,0.);
      p=mix(p,back+vec3(.03*light,.052*sin(twist),.06*light)*sin(3.14159*u),change*smoothstep(.58,.77,t));
      signal=max(core*.96,proof*(.82+edge*.18));
      power=(1.-.94*hold*boundary*(1.-change))*(1.-.05*change*boundary);
      if(change>.85 && u>0. && fract(u*10.)>.70) power*=.30;
      power*=1.+2.5*proof*(1.-hold)*(1.-smoothstep(.0,.055,abs(travel-t)));
    } else {
      power=(1.-.52*proof*open);
      if(t>.53 && fract(15.*t)>.56)power*=.16;
    }
    float theta=(t-.5)*4.6;
    float rad=.29+(f-.5)*.133+.012*edge;
    p=mix(p,vec3(rad*sin(theta),rad*cos(theta)-.09,.15*light),iris);
    power*=(.15+.67*edge*edge+.6*core)*(.44+.56*rnd);
    size+=edge*1.15+core*.75;
  } else if(id<61440) {
    // Repeated vertical threads form an access boundary, with an illuminated rim.
    int i=id-49152;
    float u=float(i/192)/63.-.5, v=float(i%192)/191.-.5;
    p=vec3(.113+(.24-.095*change)*u,.54*v+.085*u,.44*u);
    signal=.25;
    power=hold*(.095+.22*rnd+.32*abs(v))*(1.-.5*change);
    if(i%192==0||i%192==191||i/192==63||i/192==0){
      signal=1.;power=hold;size=3.4;
    }
  } else {
    // Calibrated source, destinations and review point.
    int i=id-61440, k=i/1536;
    float a=tau*float(i%256)/256.;
    float ring=float((i/256)%6);
    vec2 center=k==0?vec2(-.39,0.):k==1?vec2(.39,.218):
      k==2?vec2(.39,-.218):vec2(.113,.105);
    float radius=.016+.009*ring;
    if(ring<2.)radius*=rnd;
    if(ring>3. && i%4==0)radius+=.008;
    p=vec3(center+radius*vec2(cos(a),sin(a)),0.);
    signal=k==0||k==3?1.:k==1?proof:0.;
    power=(1.-iris)*(ring<2.?.5:ring==2.?.84:.23)*(k==3?hold:1.);
    if(k==1) power*=1.-.8*hold;
    size=2.2;
  }
  float scale=1./(1.-.67*p.z);
  gl_Position=vec4(p.xy*vec2(2.,2.4)*scale,0.,1.);
  gl_PointSize=max(1.15,size*scale*state.z);
  ink=power*state.w*scale*mix(vec3(.86),vec3(1.,.20,.052),signal);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 ink;
out vec4 color;
void main(){
 vec2 uv=gl_PointCoord*2.-1.;
 color=vec4(ink*max(0.,1.-dot(uv,uv)),1.);
}`;

export function field(canvas: HTMLCanvasElement, width: number) {
  canvas.width = width;
  canvas.height = Math.round((width * 5) / 6);
  if (width <= 1200 && (navigator.hardwareConcurrency ?? 4) <= 4) return stills(canvas);
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    failIfMajorPerformanceCaveat: width <= 1200,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return stills(canvas);
  const program = gl.createProgram();
  if (!program) throw new Error('No graphics program');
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
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Field unavailable');
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  }
  gl.useProgram(program);
  const state = gl.getUniformLocation(program, 'state');
  gl.viewport(0, 0, width, canvas.height);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0.024, 0.024, 0.024, 1);
  canvas.dataset.renderer = 'webgl2';
  return {
    prepare() {
      /* Already resident. */
    },
    render(pose: number, travel: number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(state, pose, travel, width / 875, 1.16);
      gl.drawArrays(gl.POINTS, 0, 67584);
      canvas.dataset.frame = String(Math.max(0, Math.round(pose)));
    },
    dispose() {
      gl.useProgram(null);
      gl.deleteProgram(program);
      reset(canvas);
    },
  };
}

function reset(canvas: HTMLCanvasElement) {
  canvas.width = canvas.height = 0;
  delete canvas.dataset.renderer;
  delete canvas.dataset.frame;
}

// A lower-cost exposure blend for small CPU budgets and browsers without GL.
// Decode at most two adjacent studies per transition, never during the opening.
function stills(canvas: HTMLCanvasElement) {
  const surface = canvas.getContext('2d', { alpha: false });
  if (!surface) throw new Error('No drawing surface');
  const ctx = surface;
  canvas.dataset.renderer = 'blend';
  const images = new Map<number, HTMLImageElement>();
  let position = 0,
    live = true;
  function study(i: number) {
    if (!images.has(i)) {
      const image = new Image();
      images.set(i, image);
      image.onload = () => {
        if (!live || document.hidden || document.querySelector('.menu[open]')) return;
        const bounds = canvas.getBoundingClientRect();
        if (bounds.bottom > 0 && bounds.top < innerHeight) paint();
      };
      image.onerror = () => {
        if (live) canvas.dispatchEvent(new Event('contextlost'));
      };
      image.src = '/art/study-' + i + (canvas.width < 750 ? '-small' : '') + '.webp';
    }
    return images.get(i)!;
  }
  function paint() {
    const pose = Math.max(0, position);
    const lo = Math.floor(pose),
      hi = Math.ceil(pose);
    const a = study(lo),
      b = study(hi);
    const ready = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
    if (!ready(a) && !ready(b)) return;
    const width = canvas.width,
      height = canvas.height;
    const blend = ready(a) ? (ready(b) ? pose - lo : 0) : 1;
    const widen = Math.max(0, -position) * 0.17;
    if (blend < 1)
      ctx.drawImage(
        a,
        -width * widen,
        -height * widen,
        width * (1 + 2 * widen),
        height * (1 + 2 * widen),
      );
    if (blend > 0) {
      ctx.globalAlpha = blend;
      ctx.drawImage(b, 0, 0, width, height);
      ctx.globalAlpha = 1;
    }
    canvas.dataset.frame = String(blend < 0.5 ? lo : hi);
  }
  return {
    prepare() {
      study(0);
    },
    render(pose: number) {
      position = pose;
      paint();
    },
    dispose() {
      live = false;
      images.clear();
      reset(canvas);
    },
  };
}
