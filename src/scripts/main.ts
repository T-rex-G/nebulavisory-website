import { gsap } from 'gsap';
import { prepare, type Frame } from './art';
import './waitlist';

const get = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) =>
  root.querySelector<T>(q)!;
const motion = get<HTMLButtonElement>('#motion');
// The self-contained file opens on the comparison, while the site opens on Iris.
if (document.documentElement.hasAttribute('data-offline') && !location.hash)
  location.replace('#review');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let dispose = () => {};
let freeze = () => {};
let shown: HTMLElement | null = null;

function mount() {
  dispose();
  const name = location.hash.slice(1);
  const scene = get('#' + (['trace', 'formation', 'review'].includes(name) ? name : 'iris'));
  shown = scene;
  window.scrollTo(0, 0);
  if (scene.id === 'review') {
    freeze = () => {};
    dispose = () => {};
    return;
  }
  const frame: Frame = { x: 0, y: 0, t: 0, morph: 0, entry: 1 };
  const artButton = get<HTMLButtonElement>('.art-button', scene);
  let active = false;
  const canvas = get<HTMLCanvasElement>('canvas', scene);
  let render: ReturnType<typeof prepare>;
  const orbit = get('.orbit');
  const fiber = get('.fibers');
  const wheel = get('.index-wheel');
  const arc = get('.arc');
  const scan = get('.scan');
  const iris = scene.id === 'iris';
  const listener = new AbortController();
  const signal = listener.signal;
  let last = 0;
  const budget =
    window.matchMedia('(max-width:740px)').matches ||
    navigator.hardwareConcurrency <= 4 ||
    scene.id === 'formation';
  const tick = (time: number, delta: number) => {
    if (time - last < 1 / (budget ? 30 : 60) - 0.003) return;
    frame.t += Math.min(0.08, last ? time - last : delta / 1000);
    last = time;
    paint();
  };
  function paint() {
    if (iris) {
      const { t, x, y, morph: m, entry: e } = frame;
      orbit.style.transform =
        'translate3d(' +
        x * 13 +
        'px,' +
        y * 11 +
        'px,0) scale(' +
        (1 + 0.24 * m + 0.12 * (1 - e)) +
        ')';
      fiber.style.transform =
        'rotate(' +
        (2.5 * Math.sin(t * 0.36) + 12 * m - 6 * (1 - e)) +
        'deg) scale(' +
        (1 + 0.036 * Math.cos(t * 1.1) + 0.09 * m) +
        ')';
      fiber.style.filter =
        m > 0.001
          ? 'sepia(' + m + ') saturate(' + (1 + 2 * m) + ') hue-rotate(' + -28 * m + 'deg)'
          : '';
      wheel.style.transform = 'rotate(' + (t * 4 + m * 78) + 'deg)';
      scan.style.transform =
        'rotate(' +
        (-t * 13 + m * 160) +
        'deg) scale(' +
        (1.05 + m * 0.32 + 0.09 * Math.sin(t * 1.1)) +
        ')';
      arc.style.transform = 'rotate(' + (t * 22 - 50 + m * 100) + 'deg)';
    } else render?.(frame);
  }
  const intro = gsap.timeline({ paused: true });
  if (!paused) {
    intro
      .from(frame, { entry: 0.14, duration: 1.65, ease: 'power3.out' }, 0)
      .from(
        scene.querySelectorAll('h1 > span,h1 > em'),
        { opacity: 0.25, yPercent: 26, duration: 0.95, ease: 'expo.out', stagger: 0.085 },
        0,
      )
      .from(
        scene.querySelectorAll('p,.join'),
        { opacity: 0.45, y: 10, duration: 0.65, stagger: 0.07, ease: 'power2.out' },
        0.13,
      )
      .play();
  }
  let input: gsap.core.Tween | undefined;
  if (!iris) {
    // On touch, the illustration itself doubles as a large activation target.
    scene.addEventListener(
      'click',
      (event) => {
        const target = event.target as HTMLElement;
        if (target.closest('a,button,div.brief,h1,p')) return;
        if (scene.id === 'trace' || event.clientY < window.innerHeight * 0.45) artButton.click();
      },
      { signal },
    );
  }
  let move: gsap.core.Tween | undefined;
  function point(x: number, y: number) {
    if (paused) return;
    move?.kill();
    move = gsap.to(frame, { x, y, duration: 0.68, ease: 'power3.out' });
  }
  scene.addEventListener(
    'pointermove',
    (e) => {
      const rect = (canvas || scene).getBoundingClientRect();
      const y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      point((e.clientX / window.innerWidth) * 2 - 1, y);
    },
    { signal },
  );
  scene.addEventListener('pointerleave', () => point(0, 0), { signal });
  artButton.setAttribute('aria-pressed', 'false');
  function label() {
    const text = artButton.querySelector('span');
    if (text)
      text.textContent = iris ? (active ? 'Release' : 'Focus') : active ? 'Reform' : 'Disperse';
    if (iris) artButton.setAttribute('aria-label', active ? 'Release focus' : 'Focus iris');
  }
  label();
  artButton.addEventListener(
    'click',
    () => {
      active = !active;
      artButton.setAttribute('aria-pressed', String(active));
      label();
      input?.kill();
      if (paused) {
        frame.morph = +active;
        paint();
        return;
      }
      input = gsap.to(frame, {
        morph: +active,
        duration: iris ? 0.92 : 1.45,
        ease: 'power3.inOut',
      });
    },
    { signal },
  );
  const size =
    canvas && typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          render = prepare(canvas);
          paint();
        })
      : null;
  if (canvas) {
    if (size) size.observe(canvas);
    else render = prepare(canvas);
  }
  freeze = () => {
    const blocked = document.hidden || !!document.querySelector('dialog[open]') || paused;
    gsap.ticker.remove(tick);
    if (paused) {
      intro.progress(1);
      input?.progress(1);
      move?.progress(1);
      paint();
    }
    for (const animation of [intro, move, input]) animation?.paused(blocked);
    if (!blocked) {
      last = 0;
      gsap.ticker.add(tick);
    }
  };
  paint();
  freeze();
  dispose = () => {
    listener.abort();
    size?.disconnect();
    gsap.ticker.remove(tick);
    intro.revert();
    input?.kill();
    move?.kill();
    if (canvas) {
      canvas.parentElement?.classList.remove('rendered');
      canvas.width = 1;
      canvas.height = 1;
    }
  };
}
function setMotion(value: boolean) {
  paused = value;
  document.body.classList.toggle('paused', paused);
  motion.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion');
  freeze();
}
motion.onclick = () => setMotion(!paused);
reduced.addEventListener('change', () => setMotion(reduced.matches));
setMotion(paused);
mount();
function route() {
  const name = location.hash.slice(1) || 'iris';
  if (shown?.id === name) return;
  mount();
  shown?.setAttribute('tabindex', '-1');
  if (!shown?.contains(document.activeElement)) shown?.focus({ preventScroll: true });
}
window.addEventListener('popstate', route);
window.addEventListener('hashchange', route);
window.addEventListener('pagehide', () => dispose());
window.addEventListener('pageshow', (e) => {
  if (e.persisted) mount();
});
document.addEventListener('visibilitychange', () => freeze());
for (const trigger of document.querySelectorAll<HTMLButtonElement>('[data-panel]')) {
  trigger.onclick = () => {
    const dialog = get<HTMLDialogElement>('#' + trigger.dataset.panel);
    dialog.showModal();
    freeze();
    if (!paused)
      gsap.fromTo(
        dialog,
        { opacity: 0.35, y: 18 },
        {
          opacity: 1,
          y: 0,
          ease: 'power3.out',
          duration: 0.38,
          overwrite: true,
          clearProps: 'opacity,transform',
        },
      );
  };
}
for (const dialog of document.querySelectorAll('dialog')) {
  get('.close', dialog).onclick = () => dialog.close();
  dialog.onclose = () => freeze();
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  };
}
