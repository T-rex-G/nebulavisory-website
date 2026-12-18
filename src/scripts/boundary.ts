import { palm } from './palm';
import { surface } from './surface';

const button = document.querySelector<HTMLButtonElement>('.boundary');
const hand = document.querySelector<HTMLCanvasElement>('.fingers');
const canvas = button?.querySelector('canvas');
if (button && canvas && hand) enhance(button, canvas, hand);

function enhance(button: HTMLButtonElement, canvas: HTMLCanvasElement, hand: HTMLCanvasElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = document.querySelector<HTMLDetailsElement>('.menu');
  let open = false,
    running = false,
    visible = false,
    frame = 0;
  let turn = 0,
    split = 0,
    tilt = 0,
    bias = 0,
    targetBias = 0,
    targetTilt = 0;
  let renderHand: ReturnType<typeof palm>;
  let draw: ReturnType<typeof surface>;
  let last = 0;
  const active = () => running && visible && !document.hidden && !menu?.open;
  function rest() {
    cancelAnimationFrame(frame);
    last = frame = 0;
  }
  function paint() {
    const pose = split * split * (3 - 2 * split) - (1 - turn) * (1 - turn) * (1 + 2 * turn);
    renderHand?.(Math.abs(pose) < 0.0008 ? 0 : pose > 0.9992 ? 1 : pose);
    draw?.((turn - 1) * 1.9 + bias + split * 0.74, split * split * (3 - 2 * split), tilt);
  }
  function step(now: number) {
    frame = 0;
    if (!active() || !draw) return;
    const delta = last ? Math.min(70, now - last) : 17;
    last = now;
    const instant = reduced.matches;
    const ease = (from: number, to: number, speed: number) =>
      instant || Math.abs(to - from) < 0.002 ? to : to + (from - to) * Math.exp(-delta / speed);
    const openness = Number(open);
    split = ease(split, openness, 244);
    turn = ease(turn, 1, 385);
    bias = ease(bias, targetBias, 128);
    tilt = ease(tilt, targetTilt, 132);
    paint();
    if (turn !== 1 || split !== openness || bias !== targetBias || tilt !== targetTilt) {
      frame = requestAnimationFrame(step);
    } else last = 0;
  }
  function request() {
    if (!active()) return rest();
    if (!frame) frame = requestAnimationFrame(step);
  }
  function fit() {
    if (!running) return;
    const width = canvas.getBoundingClientRect().width;
    const small = width < 480 || navigator.hardwareConcurrency <= 2;
    const side = Math.min(
      1120,
      Math.round(width * Math.min(2.25, Math.max(1.65, devicePixelRatio))),
    );
    if (side <= 0 || (draw && canvas.width === side)) return;
    canvas.width = canvas.height = side;
    draw = surface(canvas, small ? 3800 : 7200);
    const resolution = small ? 864 : 1536;
    if (hand.width !== resolution) renderHand = palm(hand, resolution);
    hand.hidden = !renderHand;
    if (draw) paint();
    else button.hidden = true;
    request();
  }
  function center() {
    targetTilt = targetBias = 0;
    request();
  }
  const observer = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    request();
  });
  const resize = new ResizeObserver(fit);
  function start() {
    if (running || !canvas.getContext('2d')) return;
    running = true;
    if (reduced.matches) turn = 1;
    button.hidden = false;
    observer.observe(button);
    resize.observe(button);
    fit();
  }
  button.addEventListener('click', () => {
    open = !open;
    button.setAttribute('aria-pressed', String(open));
    request();
  });
  button.addEventListener('pointermove', (e) => {
    if (!active() || reduced.matches || e.pointerType !== 'mouse') return;
    const r = button.getBoundingClientRect();
    targetTilt = ((e.clientX - r.left) / r.width - 0.5) * 0.52;
    targetBias = ((e.clientY - r.top) / r.height - 0.5) * 0.78;
    request();
  });
  button.addEventListener('pointerleave', center);
  reduced.addEventListener('change', center);
  document.addEventListener('visibilitychange', request);
  menu?.addEventListener('toggle', request);
  window.addEventListener('pagehide', () => {
    running = visible = false;
    rest();
    observer.disconnect();
    resize.disconnect();
    canvas.width = canvas.height = 0;
    hand.width = hand.height = 0;
    hand.hidden = true;
    renderHand = undefined;
    draw = undefined;
    button.hidden = true;
  });
  window.addEventListener('pageshow', start);
  start();
}
