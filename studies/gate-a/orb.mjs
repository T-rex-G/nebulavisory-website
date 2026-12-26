// Horizon Company study. A particle volume in material space with a true cut through x = 0.
// One object persists as it opens. The hub, forks and independent reference have
// fixed 3D coordinates. The shell and the contacts on its inner rim separate.
const { sin, cos, PI, abs, min, max, sqrt } = Math,
  tau = 2 * PI;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));

function material(factor) {
  let seed = 482;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const points = [];
  const add = (x, y, z, size, light, region) => points.push(x, y, z, size, light, region);
  function ball(center, r, group, n) {
    for (let i = 0; i < n * factor; i++) {
      const a = rand() * tau,
        b = rand() * 2 - 1,
        c = sqrt(1 - b * b),
        w = r * (0.3 + 0.72 * sqrt(rand()));
      add(
        center[0] + w * c * cos(a),
        center[1] + w * b,
        center[2] + w * c * sin(a),
        0.64 + rand() * 0.5,
        0.46 + 0.82 * rand(),
        group,
      );
    }
  }
  // Density bands travel around the envelope and turn toward the illuminated lip.
  for (let i = 0; i < 22500 * factor; i++) {
    const a = rand() * tau,
      ax = 2 * rand() - 1,
      s = sqrt(1 - ax * ax);
    const curl = a + 1.7 * ax + 0.28 * sin(3 * a + ax);
    const crease = sin(22 * ax + 5 * sin(curl * 3) + 0.9 * sin(7 * a));
    const vein = cos(15 * ax + 7 * curl + 1.1 * sin(8 * a));
    const ridge = clamp(0.52 + 0.32 * crease + 0.28 * vein);
    const depth =
      0.958 + 0.032 * ridge + 0.026 * rand() - 0.123 * rand() ** 10 + 0.11 * rand() ** 83;
    const star = rand() ** 13;
    add(
      ax * depth,
      s * cos(a) * depth,
      s * sin(a) * depth,
      0.46 + 0.58 * rand() + star,
      0.14 + 0.19 * rand() + 0.41 * ridge ** 2 + 0.55 * star,
      4,
    );
  }
  // Fine ridges across a continuous undulating surface.
  for (let j = 0; j < 19; j++) {
    const lat = (j - 9) / 10;
    for (let i = 0; i < 630 * factor; i++) {
      const a = tau * rand(),
        x = lat + 0.072 * cos(3 * a + lat * 5) + 0.027 * sin(5 * a - lat) + 0.027 * rand();
      const r = sqrt(max(0, 1 - x * x));
      add(x, r * cos(a), r * sin(a), 0.52 + 0.36 * rand(), 0.74 + 0.51 * rand(), 4);
    }
  }
  for (const side of [-1, 1])
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 580 * factor; i++) {
        const a = (tau * i) / (580 * factor),
          r = 1 - j * 0.026;
        if (j === 2 && i % 10 > 3) continue;
        add(0.01 * side, r * cos(a), r * sin(a), j === 0 ? 1 : 0.65, 0.68 + rand() * 0.41, 5);
      }
    }
  // One signal gives rise to two hypotheses. A second observation supports
  // only one of the branches. A narrow gate lies on the way to the exterior.
  const signal = [-0.33, 0.06, 0.13],
    owner = [0.31, -0.34, 0.21],
    other = [0.37, 0.39, -0.2],
    check = [-0.13, -0.77, -0.18],
    gate = [0.79, -0.2, 0.18];
  const path = (u, v, group, arch, dotted = false) => {
    for (let i = 0; i < 710 * factor; i++) {
      const t = rand(),
        weight = sin(PI * t);
      if (dotted && (t * 8) % 1 < 0.42) continue;
      const thread = i % 7,
        spread = sin(t * PI) * 0.055;
      const xyz = u.map(
        (x, index) =>
          x +
          (v[index] - x) * t +
          arch[index] * weight +
          ((spread * (thread - 3)) / 3) * sin(index + 4 * t) +
          0.014 * (rand() - 0.5),
      );
      add(...xyz, thread < 2 ? 1.1 : 0.61, 0.45 + 0.55 * rand(), group);
    }
  };
  path(signal, owner, 1, [0.11, 0.09, 0.28]);
  path(signal, other, 1, [0.02, 0.17, -0.23], true);
  path(check, owner, 2, [0.01, -0.035, 0.41]);
  path(owner, gate, 3, [0.07, -0.01, 0.04]);
  path([-0.86, 0.31, 0.18], signal, 0, [0.035, -0.05, 0.13]);
  ball(signal, 0.199, 0, 1240);
  ball(owner, 0.104, 1, 400);
  ball(other, 0.088, 1, 260);
  ball(check, 0.092, 2, 330);
  for (let i = 0; i < 630 * factor; i++) {
    const t = rand() * tau,
      r = 0.222 + 0.008 * rand();
    add(
      signal[0] + r * cos(t),
      signal[1] + 0.65 * r * sin(t),
      signal[2] + 0.74 * r * sin(t),
      0.72,
      0.88,
      0,
    );
    for (const line of [-1, 1]) {
      add(gate[0] + line * 0.033, gate[1] + 0.155 * cos(t), gate[2] + 0.155 * sin(t), 1.1, 0.92, 3);
    }
  }
  // The two contacts have a physical origin. A funnel of supporting fibers
  // runs from the entry and exit to their respective brackets around the hub.
  for (const sign of [-1, 1])
    for (let i = 0; i < 2200 * factor; i++) {
      const a = (tau * (i % 26)) / 26,
        t = rand(),
        s = t * t,
        w = sign < 0 ? 0.31 : -0.2;
      const r = (1 - s) * 0.04 + s * 0.9,
        t0 = cos(a),
        t1 = sin(a);
      const x = sign * (0.837 + 0.12 * t + 0.12 * s + 0.04 * rand() + 0.37 * t1 * s);
      add(
        x,
        w * (1 - t) + r * t0,
        0.18 * (1 - t) + r * t1,
        0.69 + rand() * 0.25,
        0.29 + 0.51 * rand(),
        sign < 0 ? 0 : 3,
      );
    }
  return new Float32Array(points);
}

// A compact, precomputed splat palette. Depth limits occlusion to the front
// of each sheet, while adjacent grains retain their brightest sample.
function raster(c) {
  const width = c.canvas.width,
    height = c.canvas.height,
    px = c.createImageData(width, height);
  const palette = new Uint8ClampedArray(512 * 4);
  for (let i = 0; i < 512; i++) {
    const t = (i % 256) / 255,
      w = i >= 256;
    palette[4 * i] = w ? 199 + 56 * t : 202 + 126 * t;
    palette[4 * i + 1] = w ? 192 + 63 * t : 39 + 83 * t + 140 * t ** 4;
    palette[4 * i + 2] = w ? 188 + 67 * t : 8 + 52 * t + 194 * t ** 4;
    palette[4 * i + 3] = min(255, 578 * t);
  }
  const depth = new Int16Array(width * height);
  const lum = new Uint8Array(width * height);
  const pixels = new Uint32Array(px.data.buffer),
    ramp = new Uint32Array(palette.buffer);
  const brushes = Array.from({ length: 144 }, (_, k) => {
    const d = (k >> 4) + 2,
      x = (k & 3) * 0.25 + 0.125,
      y = ((k >> 2) & 3) * 0.25 + 0.125,
      samples = [];
    for (let j = -5; j <= 5; j++)
      for (let i = -5; i <= 5; i++) {
        const f = 1 - (4 * ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2)) / (d * d);
        if (f > 0) samples.push(j * width + i, f * (1.48 - 0.48 * f));
      }
    return new Float32Array(samples);
  });
  return {
    begin() {
      depth.fill(-32768);
      lum.fill(0);
      pixels.fill(0);
    },
    add(u, v, z, d, light, silver) {
      const x = (u * 4) | 0,
        y = (v * 4) | 0;
      if (x < 24 || y < 24 || x >= 4 * width - 24 || y >= 4 * height - 24) return;
      const brush = brushes[((clamp((d + 0.5) | 0, 2, 10) - 2) << 4) + (x & 3) + ((y & 3) << 2)];
      const p = (x >> 2) + width * (y >> 2),
        l = clamp(light) * 255,
        r = (z * 500) | 0;
      for (let j = 0; j < brush.length; j += 2) {
        const q = p + brush[j],
          f = (l * brush[j + 1]) | 0;
        if (r < depth[q] - 44 || f < 6 || (f <= lum[q] && r < depth[q] + 58)) continue;
        depth[q] = r;
        lum[q] = f;
        pixels[q] = ramp[f + (silver ? 256 : 0)];
      }
    },
    end() {
      c.putImageData(px, 0, 0);
    },
  };
}

export function projectOrb(c, quality = 1) {
  const scene = material(quality),
    buffer = raster(c),
    width = c.canvas.width;
  const grain = width / 355 / sqrt(quality);
  return function draw(p) {
    const { angle, open, mode, mouseX, mouseY, pressure } = p;
    const roll = -0.16 * open,
      cr = cos(roll),
      sr = sin(roll);
    const yaw = angle + 0.06,
      cy = cos(yaw),
      sy = sin(yaw),
      tilt = 0.14 + 0.13 * sy - 0.08 * open * sy * (1 + sy),
      ct = cos(tilt),
      st = sin(tilt);
    const peel = 0.42 * open,
      cp = cos(peel),
      sp = sin(peel);
    const radius = 0.247 - (0.049 + 0.017 * sy * sy) * open;
    buffer.begin();
    for (let i = 0; i < scene.length; i += 6) {
      let x = scene[i],
        y = scene[i + 1],
        z = scene[i + 2];
      const group = scene[i + 5],
        shell = group >= 4,
        rim = group === 5;
      if ((shell && rim && open < 0.015) || (!shell && open < 0.1)) continue;
      const side = x < 0 ? -1 : 1;
      if (shell) {
        const a = cp * x + side * (sp * z + 1.12 * open);
        z = cp * z - sp * side * x;
        x = a;
      } else x *= open;
      const rx = x * cy + z * sy,
        rz = z * cy - x * sy;
      const ry = y * ct - rz * st,
        depth = rz * ct + y * st;
      const X = rx * cr - ry * sr,
        Y = ry * cr + rx * sr;
      const scale = radius / (1 - depth * 0.135);
      let u = X * scale,
        v = Y * scale;
      const ox = u - mouseX,
        oy = v - mouseY;
      const press = pressure * max(0, 1 - (ox * ox + oy * oy) * 64) * clamp(0.35 + depth);
      u += ox * 0.55 * press;
      v += oy * 0.55 * press;
      let value = scene[i + 4],
        size = scene[i + 3],
        silver = false;
      const focus = clamp(1 - abs(mode - (shell ? 3 : group)));
      if (shell) {
        const light = clamp(0.19 - 0.28 * X - 0.81 * Y + 0.47 * depth);
        const edge = clamp(1 - 2.3 * abs(depth - 0.12));
        const shade = clamp(0.42 + 0.8 * depth);
        value *=
          0.13 + 0.73 * shade + 1.16 * edge * edge + 0.72 * light + 0.39 * press + 0.55 * open;
        value *= 1 - (0.58 - 0.2 * focus) * open;
        size *= 0.72 + 0.22 * depth + 0.32 * edge + 0.22 * light + 0.21 * press;
        if (rim) {
          value = (0.29 + 0.16 * depth + 0.31 * focus + 0.27 * scene[i + 4]) * open;
          size = 0.76 + 0.28 * focus;
          silver = focus < 0.5;
        }
      } else {
        value *= open * (0.5 + 0.62 * focus + 0.22 * depth);
        size *= 0.97 + 0.34 * focus + 0.17 * depth;
        silver = focus < 0.5;
      }
      buffer.add((0.5 + u) * width, (0.3 + v) * width, depth, grain * size, value, silver);
    }
    buffer.end();
  };
}

// Controls remain ordinary HTML. Without an active renderer the static
// alternative and all four explanations are available, including on failure.
export function mountOrb(root) {
  if (
    !root ||
    !window.ResizeObserver ||
    !window.IntersectionObserver ||
    navigator.deviceMemory <= 1
  )
    return () => {};
  const find = (q) => root.querySelector(q);
  const canvas = find('canvas');
  let c;
  try {
    c = canvas.getContext('2d');
  } catch {
    return () => {};
  }
  if (!c) return () => {};
  const toggle = find('.orb-toggle');
  const choices = [...root.querySelectorAll('.orb-choices button')];
  const readings = [...root.querySelectorAll('.orb-text p')];
  const controls = find('.orb-controls');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const on = (el, type, cb) => el.addEventListener(type, cb, { signal: events.signal });
  let visible = false,
    away = false,
    lost = false,
    disposed = false,
    frame = 0,
    last = 0,
    draw;
  let grip = null,
    angle = 0,
    layer = 0,
    opened = false,
    pressure = 0;
  const state = { angle: 0, mode: 0, open: 0, pressure: 0, mouseX: 0, mouseY: 0 };
  const awake = () => !disposed && !document.hidden && !lost && !away && visible;
  function setReading() {
    const live = root.hasAttribute('data-ready');
    root.toggleAttribute('data-open', live && opened);
    toggle.textContent = opened ? 'Reassemble' : 'Open sphere';
    toggle.setAttribute('aria-expanded', String(opened));
    choices.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === layer));
      readings[i].hidden = live && i !== layer;
    });
  }
  function fit() {
    if (!awake()) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const small = rect.width < 415 || navigator.hardwareConcurrency <= 2;
    const width = min(
      small ? 760 : 1100,
      Math.round((rect.width * max(1.5, min(devicePixelRatio, 2))) / 5) * 5,
    );
    if (!draw || width !== canvas.width) {
      canvas.width = width;
      canvas.height = width * 0.6;
      try {
        draw = projectOrb(c, small ? 0.52 : 1);
        draw(state);
      } catch (error) {
        // Retain the still and readable decision on allocation or driver failure.
        lost = true;
        detach();
        console.warn('Using static Company illustration', error);
        return;
      }
      root.setAttribute('data-live', '');
      root.setAttribute('data-ready', '');
      setReading();
    }
    request();
  }
  function cancel() {
    cancelAnimationFrame(frame);
    last = frame = 0;
    grip = null;
    pressure = 0;
  }
  function detach() {
    cancel();
    draw = null;
    if (!lost) canvas.width = canvas.height = 0;
    root.removeAttribute('data-live');
    root.removeAttribute('data-ready');
    setReading();
  }
  function request() {
    if (!frame && awake() && draw) frame = requestAnimationFrame(step);
  }
  function step(time) {
    frame = 0;
    if (!awake() || !draw) return;
    const delta = last ? clamp(time - last, 1, 54) : 17;
    last = time;
    let moving = false;
    function ease(key, goal, speed) {
      const d = state[key] - goal;
      if (reduced.matches || abs(d) < 0.002) state[key] = goal;
      else {
        moving = true;
        state[key] = goal + d * Math.exp(-delta / speed);
      }
    }
    ease('angle', angle, grip ? 26 : 120);
    ease('open', Number(opened), 132);
    ease('mode', layer, 75);
    ease('pressure', reduced.matches ? 0 : pressure, 95);
    draw(state);
    if (moving) request();
    else last = 0;
  }
  function view(bearing) {
    angle = state.angle + Math.atan2(sin(bearing - state.angle), cos(bearing - state.angle));
  }
  function change(open) {
    opened = open;
    layer = 0;
    view(0);
    pressure = 0;
    setReading();
    request();
  }
  function choose(i) {
    layer = i;
    view([0, 0.285, -0.34, 0.15][i]);
    setReading();
    request();
  }
  function turn(direction) {
    angle += direction * (opened ? 0.43 : 0.7);
    request();
  }
  on(toggle, 'click', () => change(!opened));
  on(find('.orb-reset'), 'click', () => change(false));
  on(find('.orb-right'), 'click', () => turn(1));
  on(find('.orb-left'), 'click', () => turn(-1));
  choices.forEach((b, i) => on(b, 'click', () => choose(i)));
  on(controls, 'keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      turn(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  function touch(e) {
    const box = canvas.getBoundingClientRect();
    state.mouseX = (e.clientX - box.left) / box.width - 0.5;
    state.mouseY = (e.clientY - box.top) / box.width - 0.3;
    pressure = 1;
  }
  on(canvas, 'pointerdown', (e) => {
    if (!e.isPrimary) {
      grip = null;
      pressure = 0;
      request();
      return;
    }
    if (e.button !== 0) return;
    touch(e);
    grip = {
      x: e.clientX,
      y: e.clientY,
      time: e.timeStamp,
      start: state.angle,
      id: e.pointerId,
      last: e.clientX,
      velocity: 0,
      drag: false,
    };
    canvas.setPointerCapture(e.pointerId);
    request();
  });
  on(canvas, 'pointermove', (e) => {
    if (!grip) {
      if (e.pointerType === 'mouse' && !reduced.matches) {
        touch(e);
        request();
      }
      return;
    }
    if (grip.id !== e.pointerId) return;
    const dx = e.clientX - grip.x;
    if (!grip.drag && abs(dx) > 6 && abs(dx) > abs(e.clientY - grip.y)) grip.drag = true;
    if (grip.drag) {
      const ratio = (opened ? 3.6 : 5.2) / canvas.clientWidth;
      angle = grip.start + dx * ratio;
      grip.velocity = ((e.clientX - grip.last) * ratio) / max(8, e.timeStamp - grip.time);
      grip.last = e.clientX;
      grip.time = e.timeStamp;
    }
    touch(e);
    request();
  });
  on(canvas, 'pointerup', (e) => {
    if (grip?.id !== e.pointerId) return;
    if (grip.drag) {
      if (!reduced.matches && e.timeStamp - grip.time < 95)
        angle += clamp(grip.velocity * 56, -0.51, 0.51);
    } else if (Math.hypot(e.clientX - grip.x, e.clientY - grip.y) < 9) {
      change(!opened);
    }
    grip = null;
    pressure = 0;
    request();
  });
  function release() {
    grip = null;
    pressure = 0;
    request();
  }
  on(canvas, 'pointerleave', () => {
    if (!grip) release();
  });
  on(canvas, 'pointercancel', release);
  on(canvas, 'lostpointercapture', release);
  on(reduced, 'change', request);
  on(canvas, 'contextlost', () => {
    lost = true;
    detach();
  });
  on(canvas, 'contextrestored', () => {
    lost = false;
    fit();
  });
  on(document, 'visibilitychange', () => {
    if (document.hidden) cancel();
    else fit();
  });
  on(window, 'pagehide', () => {
    away = true;
    detach();
  });
  on(window, 'pageshow', () => {
    away = false;
    fit();
  });
  const size = new ResizeObserver(fit);
  size.observe(root);
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) fit();
    else cancel();
  });
  root.setAttribute('data-ready', '');
  setReading();
  sight.observe(root);
  return () => {
    disposed = true;
    events.abort();
    size.disconnect();
    sight.disconnect();
    detach();
  };
}
