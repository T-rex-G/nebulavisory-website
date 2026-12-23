import { layerAt, surface } from './surface';

const button = document.querySelector<HTMLButtonElement>('.boundary');
const canvas = button?.querySelector('canvas');
if (button && canvas) enhance(button, canvas);

function enhance(button: HTMLButtonElement, canvas: HTMLCanvasElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = document.querySelector<HTMLDetailsElement>('.menu');
  const controls = document.querySelector<HTMLElement>('.sphere-controls')!;
  const key = document.getElementById('core-key')!;
  const hint = document.getElementById('gesture-help')!;
  const closedHint = hint.textContent;
  const toggle = controls.querySelector<HTMLButtonElement>('.toggle-core')!;
  const choices = controls.querySelectorAll<HTMLButtonElement>('.layers button');
  const annotations = controls.querySelectorAll<HTMLElement>('.reading p');
  let open = false,
    selected = 0;
  let running = false,
    visible = false,
    frame = 0,
    last = 0;
  let turn = -1.65,
    target = 0,
    split = 0,
    tilt = 0,
    layer = 0;
  let progress = 1,
    cut = 0;
  let pulse = 0,
    force = 0,
    mx = 0,
    my = 0,
    hover = false;
  let grip: {
    id: number;
    x: number;
    y: number;
    initial: number;
    drag: boolean;
    time: number;
    position: number;
    speed: number;
  } | null = null;
  let suppress = false;
  let draw: ReturnType<typeof surface>;
  const active = () => running && visible && !document.hidden && !menu?.open;
  function rest() {
    cancelAnimationFrame(frame);
    grip = null;
    hover = false;
    last = frame = 0;
  }
  function paint() {
    draw?.(turn, split * split * (3 - 2 * split), tilt, layer, pulse, mx, my, force, progress, cut);
  }
  function step(now: number) {
    frame = 0;
    if (!active() || !draw) return;
    const delta = last ? Math.min(75, now - last) : 17;
    last = now;
    let moving = false;
    function ease(from: number, to: number, speed: number) {
      if (reduced.matches || Math.abs(to - from) < 0.005) return to;
      moving = true;
      return to + (from - to) * Math.exp(-delta / speed);
    }
    split = ease(split, Number(open), 127);
    turn = ease(turn, target, grip ? 24 : 146);
    layer = ease(layer, selected, 85);
    if (!open || reduced.matches) progress = 1;
    else if (split > 0.78 && Math.abs(layer - selected) < 0.32 && progress < 1) {
      progress = Math.min(1, progress + delta / 475);
      moving = true;
    }
    pulse = ease(pulse, 0, 110);
    const respond = hover && !reduced.matches;
    force = ease(force, respond ? 0.57 : 0, 83);
    tilt = ease(tilt, respond ? 0.32 * my : 0, 122);
    paint();
    if (moving) frame = requestAnimationFrame(step);
    else last = 0;
  }
  function request() {
    if (!active()) return rest();
    if (!frame) frame = requestAnimationFrame(step);
  }
  function fit() {
    if (!running) return;
    const width = canvas.offsetWidth;
    const small = width < 380 || navigator.hardwareConcurrency <= 2;
    const side = Math.min(
      small ? 640 : 896,
      Math.round(width * Math.min(2, Math.max(1.6, devicePixelRatio))),
    );
    if (side <= 0 || (draw && canvas.width === side)) return;
    canvas.width = canvas.height = side;
    draw = surface(canvas, small ? 2450 : 4000);
    if (!draw) return suspend();
    paint();
    request();
  }
  function indicate() {
    button.setAttribute('aria-pressed', String(open));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Reassemble' : 'Open sphere';
    hint.textContent = open ? 'Select a layer. Drag to rotate.' : closedHint;
    key.hidden = !open;
    choices.forEach((el, i) => {
      el.setAttribute('aria-pressed', String(i === selected));
      annotations[i].hidden = i !== selected;
    });
  }
  function reveal() {
    open = !open;
    if (open) {
      selected = 0;
      if (split === 0) cut = turn;
      progress = 0;
    }
    pulse = 0.8;
    if (open) target = cut + 0.62;
    else {
      // Rejoin along the original seam without unwinding whole revolutions.
      const offset = turn - cut;
      turn = cut + Math.atan2(Math.sin(offset), Math.cos(offset));
      target = cut;
    }
    indicate();
    // Only bring the newly requested explanation into view if the sphere fits too.
    if (open) {
      const top = button.getBoundingClientRect().top;
      const bottom = key.getBoundingClientRect().bottom;
      const alongside = getComputedStyle(button.closest('.custody')!).position === 'sticky';
      const fits = bottom - top <= innerHeight - 36;
      const by =
        bottom > innerHeight - 16 && (alongside || fits)
          ? bottom - innerHeight + 16
          : !alongside && fits && top < 16
            ? top - 16
            : 0;
      if (by) {
        window.scrollBy({
          top: by,
          behavior: reduced.matches ? 'instant' : 'smooth',
        });
      }
    }
    request();
  }
  function rotate(by: number) {
    target += by * 0.76;
    request();
  }
  controls
    .querySelectorAll('button[data-turn]')
    .forEach((el, i) => el.addEventListener('click', () => rotate(i ? 1 : -1)));
  function select(index: number) {
    selected = index;
    progress = 0;
    indicate();
    request();
  }
  choices.forEach((el, i) => el.addEventListener('click', () => select(i)));
  toggle.addEventListener('click', reveal);
  controls.querySelector('.reset-core')!.addEventListener('click', () => {
    // Return by the shortest route, even after several full rotations.
    const cycle = 2 * Math.PI;
    const rounds = Math.round(turn / cycle) * cycle;
    turn -= rounds;
    cut -= rounds;
    cut -= Math.round((cut - turn) / cycle) * cycle;
    target = 0;
    selected = 0;
    open = hover = false;
    pulse = 0;
    indicate();
    request();
  });
  button.addEventListener('click', (e) => {
    // One semantic toggle. The four native controls below also work independently
    // of the direct pointer shortcuts, including when motion is disabled.
    if (!e.detail) reveal();
    else if (!suppress) {
      const hit = open ? layerAt(e, canvas.getBoundingClientRect()) : -1;
      if (hit >= 0) select(hit);
      else reveal();
    }
    suppress = false;
  });
  button.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      rotate(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  button.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    suppress = false;
    grip = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      initial: target,
      drag: false,
      time: e.timeStamp,
      position: e.clientX,
      speed: 0,
    };
    button.setPointerCapture(e.pointerId);
  });
  button.addEventListener('pointermove', (e) => {
    if (!active() || !e.isPrimary) return;
    if (e.pointerType === 'mouse') {
      button.classList.toggle(
        'over-row',
        open && !grip?.drag && layerAt(e, canvas.getBoundingClientRect()) >= 0,
      );
    }
    const box = button.getBoundingClientRect();
    mx = ((e.clientX - box.left) / box.width) * 2 - 1;
    my = ((e.clientY - box.top) / box.height) * 2 - 1;
    if (grip && grip.id === e.pointerId) {
      const dx = e.clientX - grip.x;
      if (!grip.drag && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - grip.y)) {
        grip.drag = suppress = true;
      }
      if (grip.drag) {
        const velocity = (e.clientX - grip.position) / Math.max(8, e.timeStamp - grip.time);
        grip.speed = 0.6 * grip.speed + 0.4 * velocity;
        grip.time = e.timeStamp;
        grip.position = e.clientX;
        target = grip.initial + (5 * dx) / box.width;
      }
    }
    hover = e.pointerType === 'mouse' || !!grip?.drag;
    request();
  });
  function release(e: PointerEvent) {
    if (grip?.id !== e.pointerId) return;
    if (grip.drag && !reduced.matches && e.type === 'pointerup' && e.timeStamp - grip.time < 90) {
      target += Math.max(-0.9, Math.min(0.9, grip.speed * 0.65));
    }
    grip = null;
    hover = false;
    request();
  }
  button.addEventListener('pointerup', release);
  button.addEventListener('lostpointercapture', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('pointerleave', () => {
    hover = false;
    button.classList.remove('over-row');
    request();
  });
  const observer = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    request();
  });
  const resize = new ResizeObserver(fit);
  let away = false,
    lost = false;
  function start() {
    if (away || lost || running || !canvas.getContext('2d')) return;
    running = true;
    if (reduced.matches) {
      turn = target;
      split = Number(open);
      layer = selected;
      force = pulse = tilt = 0;
    }
    button.hidden = controls.hidden = false;
    indicate();
    observer.observe(button);
    resize.observe(button);
    fit();
  }
  function suspend() {
    running = visible = false;
    rest();
    observer.disconnect();
    resize.disconnect();
    if (!lost) canvas.width = canvas.height = 0;
    draw = undefined;
    button.hidden = controls.hidden = true;
  }
  reduced.addEventListener('change', request);
  document.addEventListener('visibilitychange', request);
  menu?.addEventListener('toggle', request);
  canvas.addEventListener('contextlost', () => {
    lost = true;
    suspend();
  });
  canvas.addEventListener('contextrestored', () => {
    lost = false;
    start();
  });
  window.addEventListener('pagehide', () => {
    away = true;
    suspend();
  });
  window.addEventListener('pageshow', () => {
    away = false;
    start();
  });
  start();
}
