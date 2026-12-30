import { gsap } from 'gsap';
import { story } from './story';

// Loaded only by the home document. Its timelines live and pause with that document.
function select<T extends HTMLElement = HTMLElement>(selector: string) {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error('Missing optical control ' + selector);
  return el;
}
const button = select<HTMLButtonElement>('#motion');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const hero = select('#overview');
const narrative = story();
const small = matchMedia('(max-width: 720px)');
const constrained = small.matches || navigator.hardwareConcurrency <= 4;
let stopped = reduce.matches;
let finished = false;
let onScreen = true;

let suspended = false;
const menu = document.querySelector<HTMLDetailsElement>('.menu');
const inactive = () => suspended || document.hidden || !!menu?.open;
const allowed = () => !reduce.matches && !stopped;

// Two independent layers. The finite introduction moves the optical assembly.
// Focus opens its inner field and is reversible even during playback.
const optics = select('.instrument');
const focusButton = select<HTMLButtonElement>('.focus-control');
let focused = false;
const traversal = gsap.timeline({
  paused: true,
  onComplete() {
    finished = true;
    button.setAttribute('aria-label', 'Replay motion');
  },
});
const duration = constrained ? 6.2 : 8;
traversal
  .fromTo(
    '.glass',
    { rotate: -1.9 },
    { rotate: 0, duration: duration * 0.84, ease: 'power3.out', immediateRender: false },
    0,
  )
  .fromTo(
    '.dial',
    { rotate: -6 },
    { rotate: 0, duration: duration * 0.8, ease: 'power3.out', immediateRender: false },
    0,
  )
  .fromTo(
    '.cursor',
    { rotate: 8 },
    { rotate: 0, duration, ease: 'power3.out', immediateRender: false },
    0,
  )
  .fromTo(
    '.meter i',
    { scaleX: 0 },
    { scaleX: 1, duration, ease: 'none', immediateRender: false },
    0,
  );

const focus = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } });
focus
  .to('.specimen', { scale: 1.065, rotation: 6, duration: 1.45 }, 0)
  .to('.amber', { opacity: 1, duration: 0.78 }, 0)
  .to('.hidden-field', { opacity: 1, duration: 1.1 }, 0.12)
  .to('.dial', { scale: 1.016, duration: 1.38 }, 0);
focusButton.onclick = () => {
  focused = !focused;
  focusButton.setAttribute('aria-pressed', String(focused));
  focusButton.setAttribute('aria-label', focused ? 'Release focus' : 'Focus illustration');
  hero.classList.toggle('focused', focused);
  select('.focus-reading').textContent = focused
    ? 'Case example. The private note contains the word EMBER.'
    : '';
  select('.focus-control span').textContent = focused ? 'Release' : 'Focus';
  if (!allowed()) focus.pause().progress(+focused);
  else if (focused) focus.play();
  else focus.reverse();
};
let tilt: gsap.core.Tween | undefined;
if (!constrained && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  function follow(x: number, y: number) {
    if (!allowed() || inactive() || !onScreen) return;
    tilt?.kill();
    tilt = gsap.to('.glass', { x, y, duration: 0.72, ease: 'power3.out' });
  }
  optics.addEventListener('pointermove', (e) => {
    const rect = optics.getBoundingClientRect();
    follow(
      14 * ((e.clientX - rect.left) / rect.width - 0.5),
      14 * ((e.clientY - rect.top) / rect.height - 0.5),
    );
  });
  optics.addEventListener('pointerleave', () => follow(0, 0));
}
const intro = gsap.timeline({ paused: true });
if (allowed()) {
  intro
    .fromTo(
      'h1 span',
      { yPercent: 11, opacity: 0.62 },
      {
        opacity: 1,
        yPercent: 0,
        duration: 0.85,
        stagger: 0.095,
        ease: 'expo.out',
        clearProps: 'opacity,transform',
        immediateRender: false,
      },
      0,
    )
    .fromTo(
      '.hero-copy p,.hero-copy .join',
      { y: 9, opacity: 0.93 },
      {
        y: 0,
        opacity: 1,
        duration: 0.68,
        stagger: 0.065,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        immediateRender: false,
      },
      0.12,
    );
}

function sync() {
  const block = inactive();
  if (focus.progress() !== +focused) focus.paused(block || stopped || !onScreen);
  if (tilt && tilt.progress() < 1) tilt.paused(block || stopped || !onScreen);
  if (!finished) traversal.paused(block || stopped || !onScreen);
  if (intro.progress() < 1) intro.paused(block || stopped || !onScreen);
  narrative.setState(allowed(), block);
}
function setStopped(value: boolean) {
  stopped = value;
  document.documentElement.classList.toggle('motion-enabled', allowed());
  if (stopped) {
    intro.progress(1);
    focus.pause().progress(+focused);
    tilt?.kill();
    gsap.set('.glass', { x: 0, y: 0 });
  } else if (finished) {
    finished = false;
    traversal.restart().pause();
  }
  button.setAttribute('aria-label', stopped ? 'Play motion' : 'Pause motion');
  sync();
}
button.onclick = () => setStopped(!stopped && !finished);
reduce.addEventListener('change', () => setStopped(reduce.matches));

const observer = new IntersectionObserver(
  (entries) => {
    onScreen = entries[entries.length - 1].intersectionRatio >= 0.01;
    sync();
  },
  { threshold: [0, 0.01] },
);
function watch() {
  onScreen = hero.getBoundingClientRect().bottom > 0;
  observer.observe(hero);
}
menu?.addEventListener('toggle', sync);
watch();
setStopped(stopped);
document.addEventListener('visibilitychange', sync);
window.addEventListener('pagehide', () => {
  suspended = true;
  observer.disconnect();
  narrative.dispose();
  sync();
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    suspended = false;
    watch();
    sync();
  }
});
