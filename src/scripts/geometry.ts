// The release assembly. Each surface has its own local coordinates. An orthographic
// camera projects the artwork, cut edges and their registration points together.
type Pen = CanvasRenderingContext2D;
type Point = [number, number];
const { sin, cos, PI, min, max } = Math;
const orange = '#ff5427';

function gradient(c: Pen, colors: string[], x = 660, y = 440) {
  const g = c.createLinearGradient(0, 0, x, y);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function route(c: Pen, points: Point[], color: string, weight: number) {
  c.strokeStyle = color;
  c.lineWidth = weight;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
}
function profile() {
  const path = new Path2D();
  path.roundRect(0, 0, 660, 440, 24);
  return path;
}
function stud(c: Pen, x: number, y: number, r: number, fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, PI * 2);
  c.fill();
}

// Engrave the expensive material detail once. No texture requests on the moving path.
function engrave(kind: number, scale: number) {
  const plate = document.createElement('canvas');
  plate.width = 660 * scale;
  plate.height = 440 * scale;
  const c = plate.getContext('2d')!;
  c.scale(scale, scale);
  const edge = profile();
  c.clip(edge);
  const metal = ['#fafafa', '#bbb', '#ddd', '#777', '#444', '#c8c8c8'];
  const enamel = ['#282828', '#484848', '#212121', '#151515', '#090909', '#1a1a1a'];
  const finish =
    kind === 0 ? metal : kind === 1 ? ['#ff9161', '#f84a18', '#d32705', '#ff6a31'] : enamel;
  c.fillStyle = gradient(c, finish, 440, 470);
  c.fillRect(0, 0, 660, 440);
  let seed = 897;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  // Brushed grain, guard band, contact fingers and registration holes.
  for (let i = 0; i < 800; i++) {
    c.fillStyle = i % 2 ? '#ffffff0b' : '#0000000c';
    c.fillRect(rand() * 520 - 80, rand() * 440, 120 + rand() * 480, 0.65);
  }
  c.strokeStyle = '#ffffffa0';
  c.lineWidth = 4;
  c.stroke(edge);
  c.strokeStyle = '#000b';
  c.strokeRect(34, 38, 592, 364);
  c.lineWidth = 0.9;
  c.strokeStyle = '#fff9';
  c.strokeRect(35, 39, 590, 362);
  for (let j = 0; j < 66; j++) {
    const x = 68 + 8 * j;
    c.fillStyle = gradient(c, ['#fff', '#666', '#fff'], 0, 21);
    c.fillRect(x, 0, 4, 17);
    c.fillStyle = '#1119';
    c.fillRect(x, 421, 4, 19);
  }
  for (const x of [23, 637])
    for (const y of [22, 418]) {
      stud(c, x, y + 1, 11, '#fffa');
      stud(c, x, y, 10, '#111');
      stud(c, x, y + 3, 7, '#555');
      stud(c, x, y, 6, '#050505');
    }
  c.fillStyle = '#080808';
  c.fillRect(36, 40, 588, 360);
  c.fillStyle = gradient(
    c,
    kind === 0
      ? ['#eee', '#ccc', '#fafafa', '#aaa']
      : kind === 1
        ? ['#ff7239', '#ff5427', '#ff471e', '#ed340b']
        : ['#111', '#262626', '#0a0a0a', '#101010'],
  );
  c.fillRect(41, 45, 578, 350);
  const ink = kind < 2 ? '#111' : '#ededed';
  c.fillStyle = ink;
  c.font = 'bold 18px monospace';
  c.fillText(['BUILD', 'REVIEW', 'ROUTE', 'SOURCE', 'REVISION'][kind], 72, 89);
  c.fillRect(72, 109, 515, 1.5);
  for (let j = 0; j < 40; j++) c.fillRect(464 + j * 3, 75, rand() * 2 + 0.5, 16);
  if (kind >= 3) {
    // Staggered indent levels mark a function, the same line stays selected.
    c.fillStyle = kind === 3 ? '#74210a' : '#fff';
    c.fillRect(68, 213, 523, 28);
    for (let i = 0; i < 11; i++) {
      const y = 134 + i * 22;
      c.fillStyle = i === 4 ? (kind === 3 ? orange : '#111') : '#888';
      c.fillRect(74, y, 10, 7);
      let x = 111 + [0, 1, 1, 2, 3, 2, 1, 1, 2, 1, 0][i] * 22;
      for (let j = 0; j < [4, 3, 4, 5, 4, 2, 4, 3, 3, 1, 2][i]; j++) {
        const w = 16 + rand() * 84;
        c.fillStyle = i === 4 ? (kind === 3 ? '#ff8356' : '#222') : ['#ddd', '#888', '#777'][j % 3];
        c.fillRect(x, y, w, 7);
        x += w + 7;
      }
    }
    c.fillStyle = orange;
    c.fillRect(41, 213, 11, 28);
    c.font = 'bold 62px monospace';
    c.fillText('</>', 452, 365);
  } else if (kind === 2) {
    for (const y of [160, 244, 328]) {
      const tested = y === 244;
      c.setLineDash(tested ? [] : [8, 8]);
      route(
        c,
        [
          [112, 244],
          [210, 244],
          [210 + Math.abs(y - 244), y],
          [540, y],
        ],
        tested ? orange : '#ddd',
        tested ? 13 : 5,
      );
      c.setLineDash([]);
      stud(c, 540, y, 19, tested ? orange : '#999');
      stud(c, 540, y, 12, '#111');
      if (tested) stud(c, 540, y, 6, 'white');
    }
    stud(c, 112, 244, 29, '#565656');
    stud(c, 112, 244, 22, orange);
    stud(c, 112, 244, 12, 'white');
  } else if (kind === 1) {
    for (let j = 0; j < 20; j++) {
      const x = 72 + 26 * j;
      route(
        c,
        [
          [x, 182],
          [x + 18, 144],
        ],
        ink,
        12,
      );
      route(
        c,
        [
          [x, 350],
          [x + 18, 312],
        ],
        ink,
        12,
      );
    }
    c.font = 'bold 86px monospace';
    c.fillText('HOLD', 231, 279);
  } else {
    for (let i = 0; i < 12; i++) {
      const x = 72 + i * 44;
      c.fillStyle = ink;
      c.fillRect(x, 151, 32, 189);
      for (let j = 0; j < 8; j++) {
        c.fillStyle = '#ccc';
        c.fillRect(x + 3, 157 + 23 * j, 26, rand() * 12);
      }
    }
  }
  // Bake the fine specular finish into each engraving once. The view-dependent
  // reflection on the exposed surface is drawn separately during projection.
  c.fillStyle = gradient(c, ['#ffffff02', '#fff1', '#ffffff26', '#ffffff02', '#0001'], 750, 350);
  c.fillRect(0, 0, 660, 440);
  if (kind === 0 || kind === 1) {
    c.fillStyle = gradient(c, ['#000c', '#0007', '#0001'], 560, 90);
    c.fillRect(0, 0, 660, 440);
  }
  return plate;
}

// The stationary calibration and shadow share the same surface at every angle.
function registration(width: number) {
  const image = document.createElement('canvas');
  image.width = width;
  image.height = Math.round((width * 5) / 6);
  const c = image.getContext('2d')!;
  c.scale(width / 1440, width / 1440);
  c.fillStyle = '#060606';
  c.fillRect(0, 0, 1440, 1200);
  // Ground registration. The optic's four index marks frame the assembly.
  const light = c.createRadialGradient(710, 590, 80, 720, 600, 620);
  light.addColorStop(0, '#454545');
  light.addColorStop(0.62, '#1a1a1a');
  light.addColorStop(1, '#06060600');
  c.fillStyle = light;
  c.fillRect(0, 0, 1440, 1200);
  c.lineWidth = 1;
  c.strokeStyle = '#aaa4';
  c.setLineDash([2, 11]);
  for (const radius of [536, 550]) {
    c.beginPath();
    c.arc(720, 600, radius, 0, Math.PI * 2);
    c.stroke();
  }
  c.setLineDash([]);
  for (const [x, y] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    route(
      c,
      [
        [720 + x * 522, 600 + y * 522],
        [720 + x * 566, 600 + y * 566],
      ],
      orange,
      2,
    );
  const shadow = c.createRadialGradient(720, 690, 0, 720, 690, 540);
  shadow.addColorStop(0, '#000');
  shadow.addColorStop(1, '#0000');
  c.fillStyle = shadow;
  c.fillRect(0, 0, 1440, 1200);
  return image;
}

// Walk the rounded rim clockwise. Only the faces looking towards the camera
// are visible. Project their narrow side wall once instead of stacking fills.
const rim = Array.from({ length: 36 }, (_, i): Point => {
  const corner = Math.floor(i / 9);
  const angle = ((corner + (i % 9) / 8) * PI) / 2;
  return [
    (corner === 0 || corner === 3 ? 636 : 24) + 24 * cos(angle),
    (corner < 2 ? 416 : 24) + 24 * sin(angle),
  ];
});
function bevel(c: Pen, dx: number, dy: number, metal: CanvasGradient) {
  c.beginPath();
  for (let i = 0; i < rim.length; i++) {
    const [x, y] = rim[i];
    const [u, v] = rim[(i + 1) % rim.length];
    if ((v - y) * dx <= (u - x) * dy) continue;
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.lineTo(u + dx, v + dy);
    c.lineTo(x + dx, y + dy);
    c.closePath();
  }
  c.fillStyle = metal;
  c.fill();
  for (const h of [1, 0.5]) {
    c.beginPath();
    for (let i = 0; i < rim.length; i++) {
      const [x, y] = rim[i];
      const [u, v] = rim[(i + 1) % rim.length];
      if ((v - y) * dx <= (u - x) * dy) continue;
      c.moveTo(x + dx * h, y + dy * h);
      c.lineTo(u + dx * h, v + dy * h);
    }
    c.strokeStyle = h === 1 ? '#fffa' : '#fff8';
    c.lineWidth = h === 1 ? 1.5 : 1;
    c.stroke();
  }
}

export function field(canvas: HTMLCanvasElement, width: number) {
  const c = canvas.getContext('2d')!;
  const backdrop = registration(width);
  const scale = width / 1440;
  canvas.width = width;
  canvas.height = Math.round((width * 5) / 6);
  const surfaces = new Map<number, HTMLCanvasElement>();
  const edge = profile();
  function texture(i: number) {
    const plate = surfaces.get(i) ?? engrave(i, width <= 800 ? 1 : 1.5);
    surfaces.set(i, plate);
    return plate;
  }
  function render(pose: number, travel: number) {
    const p = max(0, min(3, pose)),
      k = min(2, Math.floor(p)),
      t = p - k;
    const track = (...v: number[]) => v[k] + (v[k + 1] - v[k]) * t;
    const tilt = track(0.74, 0.844, 1.118, 0.71);
    const spin = track(-0.44, 0.45, 0.74, -0.59);
    const zoom = track(1.49, 1.13, 1.036, 1.094) + 0.085 * sin(t * PI) + min(0, pose) * 0.28;
    const a = cos(spin) * zoom,
      b = sin(spin) * cos(tilt) * zoom,
      d = -sin(spin) * zoom,
      e = cos(spin) * cos(tilt) * zoom;
    const baseY = 600;
    const project = (x: number, y: number, z: number): Point => [
      720 + x * a + y * d,
      baseY + x * b + y * e - z * zoom * sin(tilt),
    ];
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.drawImage(backdrop, 0, 0, 1440, 1200);
    const gap = track(42, 180, 212, 63);
    const shift = track(0, 127, -84, 0);
    const eject = track(0, 0, 0, 1);
    const planes = [
      [0, -shift, -gap * 1.5, -24 - eject * 61],
      [1, -shift * 0.5, -gap * 0.5, track(0, 0, 100, 0)],
      [2, track(0, -96, -21, 0), gap * 0.5, track(0, 130, -16, 0)],
      [3, shift + eject * 111, gap * 1.5 + eject * 45, track(0, -72, 0, 156)],
      [4, -520 + 355 * eject, gap * 1.5 + 120, -185],
    ];
    for (let n = 0; n < planes.length; n++) {
      const [kind, x, z, y] = planes[n];
      if (kind === 4 && eject <= 0) continue;
      c.save();
      const [X, Y] = project(x - 330, y - 220, z);
      const depth = kind === 0 ? 33 : kind === 1 ? 9 : 16;
      const h = sin(tilt) * zoom * depth;
      if (kind === 4) c.globalAlpha = min(1, 3 * eject);
      // The lens looks down the same four guide posts as each layer lifts.
      if (n > 0 && n < 4 && gap > 55) {
        const [, px, pz, py] = planes[n - 1];
        for (const [u, v] of [
          [-307, -198],
          [307, -198],
          [-307, 198],
          [307, 198],
        ]) {
          const s = project(px + u, py + v, pz),
            end = project(x + u, y + v, z - depth);
          route(c, [s, end], '#ddd4', 2);
          stud(c, ...s, 4, '#ccc');
        }
      }
      c.transform(a, b, d, e, X, Y);
      const finish =
        kind === 1
          ? ['#792100', '#ffb477', '#ff5427', '#8b2202', '#ff692d']
          : ['#444', '#aaa', '#333', '#eee', '#222', '#bbb', '#444'];
      const metal = gradient(c, finish, 482, 125);
      const thickness = h / (cos(tilt) * zoom);
      bevel(c, thickness * sin(spin), thickness * cos(spin), metal);
      c.drawImage(texture(kind), 0, 0, 660, 440);
      c.save();
      if (kind >= 3) {
        c.fillStyle = gradient(c, ['#fff0', '#fff2', '#fff0'], 750 + spin * 480, 350);
        c.fill(edge);
      }
      const reveal = track(0, 1, 0, 0);
      if (kind === 2 && reveal > 0) {
        // This bright point traverses only the independently supported route.
        const x = 112 + 428 * travel;
        const pinpoint = c.createRadialGradient(x, 244, 4, x, 244, 44);
        pinpoint.addColorStop(0, 'white');
        pinpoint.addColorStop(0.42, '#ff542781');
        pinpoint.addColorStop(1, '#ff542700');
        stud(c, x, 244, 44 * reveal, pinpoint);
      }
      if (kind === 2 && reveal < 1) {
        c.globalAlpha *= 1 - reveal;
        c.fillStyle = gradient(c, ['#000c', '#0007', '#0001'], 220 + 400 * cos(spin), 90);
        c.fill(edge);
        c.globalAlpha = 1;
      }
      if (kind === 3 && reveal > 0) {
        c.fillStyle = 'rgba(0,0,0,' + reveal * 0.5 + ')';
        c.fill(edge);
      }
      const inspection = track(0, 0, 1, 0);
      if (kind > 1 && inspection > 0) {
        c.fillStyle = 'rgba(0,0,0,' + inspection * 0.61 + ')';
        c.fill(edge);
      }
      if (kind === 1) {
        c.fillStyle = 'rgba(0,0,0,' + (0.63 - 0.63 * inspection) + ')';
        c.fillRect(30, 33, 600, 374);
      }
      c.restore();
      c.restore();
    }
    canvas.dataset.frame = String(Math.round(p));
  }
  function dispose() {
    for (const image of surfaces.values()) image.width = image.height = 0;
    surfaces.clear();
    backdrop.width = backdrop.height = 0;
    canvas.width = canvas.height = 0;
    delete canvas.dataset.frame;
  }
  return { render, prepare: () => texture(3), dispose };
}
