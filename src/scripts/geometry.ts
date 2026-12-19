// A single credential, read in four contexts. Units are local to the 600 × 500 plate.
// The static export calls the same drawing functions as the scroll layer.
type XY = [number, number];
type Route = XY[];
const ink = '#0b0b0b',
  paper = '#f6f6f6',
  silver = '#b5b5b5',
  fire = '#ff5427',
  pale = '#ff9777';
const tau = Math.PI * 2;
const routes: Route[] = [
  [
    [90, 306],
    [173, 264],
    [234, 234],
    [360, 171],
    [483, 110],
  ],
  [
    [68, 245],
    [146, 245],
    [173, 255],
    [232, 332],
    [255, 345],
    [460, 345],
  ],
  [
    [74, 246],
    [195, 246],
    [324, 246],
    [383, 246],
    [473, 246],
  ],
  [
    [75, 196],
    [199, 196],
    [244, 196],
    [284, 318],
    [361, 318],
    [403, 278],
    [450, 196],
    [526, 196],
  ],
];

function point(route: Route, t: number): XY {
  const f = Math.max(0, Math.min(0.99999, t)) * (route.length - 1),
    i = Math.floor(f);
  const [x, y] = route[i],
    [u, v] = route[i + 1];
  return [x + (u - x) * (f - i), y + (v - y) * (f - i)];
}

function engrave(c: CanvasRenderingContext2D, scene: number) {
  function path(
    points: Route,
    stroke: string,
    width = 1,
    dash: number[] = [],
    fill?: string | CanvasGradient,
  ) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    if (fill) {
      c.fillStyle = fill;
      c.closePath();
      c.fill();
    }
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.stroke();
  }
  function dot(x: number, y: number, r: number, fill: string, edge = fill, width = 1) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = fill;
    c.fill();
    c.setLineDash([]);
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke();
  }
  function label(text: string, x: number, y: number, colour = paper, small = false) {
    c.save();
    c.font = small ? '500 20px Mono,monospace' : '550 25px Instrument,Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 9;
    c.strokeStyle = ink;
    c.lineJoin = 'round';
    c.setLineDash([]);
    c.strokeText(text, x, y);
    c.fillStyle = colour;
    c.fillText(text, x, y);
    c.restore();
  }
  function glow(x: number, y: number, r: number, color = '#ff4d2238') {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, '#ff4d2200');
    c.fillStyle = light;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function vertex(x: number, y: number, bright = false) {
    dot(x, y, 7, ink, bright ? fire : '#888', 2);
    dot(x, y, 2.2, bright ? paper : silver);
  }
  function stack(x: number, y: number, r: number, layers: number, decoy = false) {
    const shell = (b: number, s: number): Route => [
      [x, b - s * 0.49],
      [x + s, b],
      [x, b + s * 0.49],
      [x - s, b],
    ];
    const base = c.createLinearGradient(x - r, y - r * 0.55, x + r, y + r * 0.45);
    base.addColorStop(0, '#161616');
    base.addColorStop(0.5, '#5b5b5b');
    base.addColorStop(1, '#242424');
    for (let i = layers - 1; i >= 0; i--) {
      const h = y + i * r * 0.135;
      path(
        shell(h, r),
        decoy ? '#ff845ae0' : i ? '#c9c9c970' : paper,
        i ? 1.25 : 2,
        decoy ? [5, 5] : [],
        decoy ? '#24110cc9' : i ? '#151515' : base,
      );
      if (i && !decoy)
        path(
          [
            [x - r, h],
            [x, h + r * 0.49],
            [x + r, h],
          ],
          i === 2 ? fire : '#999',
          1.5,
        );
    }
    for (let i = 1; i < 18; i++) {
      const t = i / 18;
      for (const a of [-1, 1])
        path(
          [
            [x + a * r * t, y - r * 0.49 * (1 - t)],
            [x - a * r * (1 - t), y + r * 0.49 * t],
          ],
          decoy ? '#ff805443' : '#f4f4f451',
          0.85,
        );
    }
    path(shell(y, r * 0.39), decoy ? pale : paper, 1.7, [], ink);
    path(shell(y, r * 0.19), fire, 1, [], fire);
  }
  function pass(x: number, y: number, col: string) {
    path(
      [
        [x - 12, y - 1],
        [x - 3, y + 8],
        [x + 14, y - 10],
      ],
      col,
      4,
    );
  }
  function blocked(x: number, y: number) {
    for (const a of [-1, 1])
      path(
        [
          [x - 10, y - 10 * a],
          [x + 10, y + 10 * a],
        ],
        fire,
        4,
      );
  }
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // Registration grid with a soft falloff. All detailed etching is painted once per plate.
  for (let y = 32; y < 480; y += 14) {
    c.fillStyle = '#ffffff20';
    for (let x = 20; x < 590; x += 14) c.fillRect(x, y, 1.8, 1.8);
  }
  const track = routes[scene];
  if (scene === 0) {
    // Solid path among alternative grants. The vertical plane intersects it at x=360.
    const points: Route = [
      [90, 306],
      [234, 234],
      [483, 110],
      [68, 163],
      [184, 105],
      [302, 48],
      [511, 263],
      [345, 346],
      [226, 405],
      [129, 204],
      [345, 293],
      [520, 185],
      [435, 325],
      [234, 349],
    ];
    for (const [a, b] of [
      [0, 9],
      [3, 9],
      [3, 4],
      [4, 5],
      [9, 4],
      [9, 1],
      [4, 1],
      [1, 10],
      [10, 6],
      [10, 7],
      [6, 11],
      [11, 2],
      [12, 6],
      [12, 7],
      [7, 8],
      [8, 13],
      [13, 1],
      [7, 13],
      [5, 2],
    ]) {
      path([points[a], points[b]], '#989898', 1.7, [4, 7]);
    }
    for (let j = 3; j < points.length; j++) {
      const [x, y] = points[j];
      if (j === 3 || j === 8 || j === 6) stack(x, y, 23, 2);
      else vertex(x, y);
    }
    const veil = c.createLinearGradient(284, 64, 430, 312);
    veil.addColorStop(0, '#ff542723');
    veil.addColorStop(0.49, '#fd4a1766');
    veil.addColorStop(1, '#ff54270a');
    path(
      [
        [284, 35],
        [433, 110],
        [433, 311],
        [284, 236],
      ],
      '#ff764acc',
      1.55,
      [],
      veil,
    );
    for (let j = 0; j <= 25; j++) {
      const x = 284 + j * 5.96,
        y = 35 + j * 3;
      path(
        [
          [x, y],
          [x, y + 201],
        ],
        '#ff744559',
        1.25,
        j % 4 ? [1, 5] : [],
      );
    }
    for (let j = 0; j < 15; j++)
      path(
        [
          [284, 35 + j * 14],
          [433, 110 + j * 14],
        ],
        '#ffc5aa42',
      );
    glow(360, 171, 88);
    path(track, ink, 10);
    path(track, fire, 4);
    stack(90, 306, 48, 3);
    stack(234, 234, 53, 4);
    stack(483, 110, 60, 6);
    vertex(360, 171, true);
    path(
      [
        [329, 260],
        [329, 372],
        [397, 372],
      ],
      fire,
      1.6,
    );
    label('Trust boundary', 444, 375, pale);
    label('Credential', 94, 372);
    label('Workload', 216, 169);
    label('Asset', 491, 43);
    path(
      [
        [76, 457],
        [138, 457],
      ],
      silver,
      2,
      [4, 6],
    );
    label('Possible', 207, 458, silver, true);
    path(
      [
        [303, 457],
        [367, 457],
      ],
      fire,
      3,
    );
    label('Tested path', 461, 458, paper, true);
  } else if (scene === 1) {
    // The same credential terminates at a service or a decoy. Only one expects traffic.
    for (const s of [-1, 1]) {
      for (let j = -16; j <= 16; j++) {
        const y = 245 + 2.15 * j,
          yy = 245 + s * 100 + 3.15 * j;
        const d = j * 2.35 * s;
        path(
          [
            [27, y],
            [150 + d, y],
            [174 + d, y + s * 12],
            [236 + d, yy - s * 11],
            [260 + d, yy],
            [445 + Math.abs(j) * 2, yy],
          ],
          s < 0 ? '#f8f8f887' : '#ff612e8a',
          j % 4 ? 1.2 : 2.25,
          s > 0 && j % 3 ? [2, 6] : [],
        );
        if (j % 3 === 0) dot(300 + (((j + 20) * 73) % 116), yy, 2.6, s < 0 ? paper : fire);
      }
    }
    glow(460, 345, 120);
    path(track, ink, 10);
    path(track, fire, 4);
    stack(460, 145, 96, 5);
    stack(460, 345, 96, 5, true);
    path(
      [
        [396, 255],
        [527, 255],
      ],
      '#929292',
      1,
      [3, 5],
    );
    label('Service', 458, 54);
    label('Decoy', 457, 457, pale);
    label('Expected', 247, 57, silver, true);
    label('Investigate', 219, 455, pale, true);
    dot(68, 245, 32, '#111', paper, 2);
    for (let i = -1; i <= 1; i++)
      path(
        [
          [56, 245 + i * 7],
          [80, 245 + i * 7],
        ],
        i === 0 ? fire : paper,
        3,
      );
    label('Credential', 93, 325);
  } else if (scene === 2) {
    // A recommendation meets an independent decision. A blocked operation ends before the gate.
    for (let i = 0; i <= 8; i++) {
      const y = 55 + i * 47;
      path(
        [
          [336, y],
          [382, y],
        ],
        '#9999',
        1,
        [2, 5],
      );
    }
    const screen = c.createLinearGradient(299, 0, 355, 0);
    screen.addColorStop(0, '#111');
    screen.addColorStop(0.75, '#444');
    screen.addColorStop(1, '#151515');
    path(
      [
        [300, 123],
        [346, 99],
        [346, 392],
        [300, 416],
      ],
      '#ccc',
      1.7,
      [],
      screen,
    );
    for (let j = 0; j < 40; j++)
      path(
        [
          [300, 123 + j * 7.4],
          [346, 99 + j * 7.4],
        ],
        '#ffffff9f',
        0.8,
      );
    for (const s of [-1, 1]) {
      for (let i = -4; i <= 4; i++) {
        const y = 246 + i * 5,
          yy = y + s * 142;
        path(
          [
            [330, y],
            [366 - i * 2 * s, y],
            [431 - i * 2 * s, yy],
            [490, yy],
          ],
          s === -1 ? '#d3d3d3ab' : '#bfbfbf',
          i === 0 ? 3 : 1,
          s === 1 ? [4, 7] : [],
        );
      }
    }
    path(track, ink, 10);
    path(track, fire, 3.7);
    path(
      [
        [41, 206],
        [86, 206],
        [106, 226],
        [106, 286],
        [41, 286],
      ],
      paper,
      2,
      [],
      ink,
    );
    path(
      [
        [86, 206],
        [86, 226],
        [106, 226],
      ],
      paper,
      2,
    );
    for (let j = 0; j <= 3; j++)
      path(
        [
          [54, 237 + j * 10],
          [j === 3 ? 82 : 94, 237 + j * 10],
        ],
        j === 1 ? fire : silver,
        2.5,
      );
    const columns: Route[] = [
      [-1, 0, 1].map((i) => [155, 246 + i * 43]),
      [-2, -1, 0, 1, 2].map((i) => [195, 246 + i * 37]),
      [-1, 0, 1].map((i) => [236, 246 + i * 46]),
    ];
    columns
      .slice(1)
      .forEach((nodes, k) =>
        nodes.forEach((p) => columns[k].forEach((q) => path([p, q], '#bbb', 1.45))),
      );
    for (const nodes of columns) for (const [x, y] of nodes) vertex(x, y, y === 246);
    dot(324, 246, 19, ink, paper, 2);
    pass(324, 246, paper);
    dot(493, 104, 25, ink, paper, 2);
    pass(493, 104, paper);
    glow(493, 246, 80);
    path(
      [
        [474, 226],
        [512, 226],
        [512, 266],
        [474, 266],
      ],
      fire,
      2,
      [],
      ink,
    );
    blocked(493, 246);
    dot(493, 388, 24, ink, silver, 2);
    dot(493, 381, 6, ink, paper, 2);
    path(
      [
        [481, 399],
        [484, 393],
        [502, 393],
        [505, 399],
      ],
      paper,
      2,
    );
    label('Untrusted', 81, 121);
    label('input', 81, 149);
    label('Agent', 192, 365);
    label('proposal', 192, 393);
    label('Policy', 323, 53);
    label('check', 323, 81);
    label('Allow', 496, 55);
    label('Block', 496, 197, pale);
    label('Review', 492, 452);
  } else {
    // The prior assertion becomes stale at a dependency change. Only the lower path is rechecked.
    for (let i = 0; i < 32; i++) {
      const y = 196 + i * 3.4;
      path(
        [
          [39, y],
          [233 - i * 0.5, y],
        ],
        i % 4 ? '#f7f7f775' : paper,
        1.15,
      );
      path(
        [
          [263 + i * 0.3, y],
          [553, y],
        ],
        '#9c9c9c7a',
        1,
        [1, 6],
      );
      path(
        [
          [237 - i * 0.5, y],
          [281 - i * 0.35, 318 + i * 2.3],
          [367 + i * 0.7, 318 + i * 2.3],
          [453 + i * 0.35, y],
          [554, y],
        ],
        i % 5 ? '#ff65387d' : '#ffae89',
        1.15,
      );
    }
    glow(245, 196, 100);
    path(
      [
        [245, 81],
        [245, 350],
      ],
      fire,
      2,
      [5, 5],
    );
    path(
      [
        [247, 196],
        [448, 196],
      ],
      silver,
      2,
      [4, 8],
    );
    label('Stale', 349, 164, silver, true);
    path(track, ink, 9);
    path(track, fire, 3.6);
    for (const [x, y] of [track[0], track[7]]) {
      dot(x, y, 25, ink, paper, 2.2);
      pass(x, y, paper);
    }
    path(
      [
        [245, 174],
        [267, 196],
        [245, 218],
        [223, 196],
      ],
      fire,
      2.3,
      [],
      ink,
    );
    blocked(245, 196);
    stack(362, 318, 42, 3);
    path(
      [
        [362, 367],
        [362, 396],
      ],
      silver,
      1.5,
    );
    label('Valid', 77, 138);
    label('Change', 245, 52, pale);
    label('Restored', 508, 139);
    label('Isolate', 221, 385, pale, true);
    label('Recheck', 363, 426);
    path(
      [
        [50, 458],
        [548, 458],
        [539, 451],
      ],
      silver,
      1.5,
    );
  }
}

export function field(canvas: HTMLCanvasElement, width: number) {
  const ctx = canvas.getContext('2d')!;
  canvas.width = width;
  canvas.height = Math.round((width * 5) / 6);
  const ratio = width / 600;
  const cache = new Map<number, HTMLCanvasElement>();
  const release = (index: number) => {
    const old = cache.get(index);
    if (old) old.width = old.height = 0;
    cache.delete(index);
  };
  const plate = (index: number) => {
    let layer = cache.get(index);
    if (!layer) {
      for (const key of cache.keys()) if (Math.abs(index - key) > 1) release(key);
      if (cache.size === 2) release(cache.keys().next().value!);
      layer = document.createElement('canvas');
      layer.width = width;
      layer.height = canvas.height;
      const context = layer.getContext('2d')!;
      context.scale(ratio, ratio);
      engrave(context, index);
      cache.set(index, layer);
    }
    return layer;
  };
  function render(pose: number, progress = 0.66) {
    const at = Math.max(0, Math.min(3, pose));
    const a = Math.floor(at),
      b = Math.ceil(at);
    const mix = Math.max(0, Math.min(1, (at - a - 0.24) / 0.52));
    const phase = mix * mix * (3 - 2 * mix);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, canvas.height);
    // Pass the token back across the plate as a new reading replaces the previous one.
    // Clip the two faces at the handoff to avoid superimposed words.
    const outgoing = point(routes[a], phase > 0 ? 1 : progress);
    const incoming = point(routes[b], phase < 1 ? 0 : progress);
    const x = outgoing[0] + (incoming[0] - outgoing[0]) * phase;
    const y = outgoing[1] + (incoming[1] - outgoing[1]) * phase - 60 * Math.sin(phase * Math.PI);
    if (phase === 0 || phase === 1) {
      ctx.drawImage(plate(phase === 0 ? a : b), 0, 0);
    } else {
      const edge = Math.round((1 - phase) * width);
      ctx.drawImage(plate(a), -phase * width * 0.055, 0);
      ctx.clearRect(edge, 0, width - edge, canvas.height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(edge, 0, width - edge, canvas.height);
      ctx.clip();
      ctx.drawImage(plate(b), (1 - phase) * width * 0.055, 0);
      ctx.restore();
      const scan = ctx.createLinearGradient(edge - 8, 0, edge + 9, 0);
      scan.addColorStop(0, '#1110');
      scan.addColorStop(0.48, '#131313');
      scan.addColorStop(0.5, '#ff7d4a');
      scan.addColorStop(0.53, '#131313');
      scan.addColorStop(1, '#1110');
      ctx.fillStyle = scan;
      ctx.fillRect(edge - 8, 0, 17, canvas.height);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (phase === 0 || phase === 1) {
      const route = routes[phase === 0 ? a : b];
      // A short illuminated segment shows where this observation came from.
      ctx.beginPath();
      for (let j = 11; j >= 0; j--) ctx.lineTo(...point(route, progress - 0.01 * j));
      ctx.lineWidth = 3.3;
      ctx.strokeStyle = '#ffb991';
      ctx.stroke();
    }
    const energy = ctx.createRadialGradient(x, y, 2, x, y, 49);
    energy.addColorStop(0, '#ff5920aa');
    energy.addColorStop(1, '#ff420000');
    ctx.fillStyle = energy;
    ctx.fillRect(x - 50, y - 50, 100, 100);
    ctx.beginPath();
    for (let j = 0; j < 4; j++)
      ctx.lineTo(x + Math.cos((j * Math.PI) / 2) * 13, y + Math.sin((j * Math.PI) / 2) * 13);
    ctx.closePath();
    ctx.fillStyle = fire;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.fillStyle = paper;
    ctx.fillRect(x - 3.5, y - 3.5, 7, 7);
  }
  return {
    render,
    dispose() {
      for (const index of cache.keys()) release(index);
      canvas.width = canvas.height = 0;
    },
  };
}
