import { gsap } from 'gsap';
import { story } from './story';
import './waitlist';

const select = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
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
const hasDialog = () => !!document.querySelector('dialog[open]');
const inactive = () => suspended || document.hidden || hasDialog();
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
const duration = constrained ? 9 : 12;
traversal
  .fromTo(
    '.housing',
    { scale: 1.075, opacity: 0.78 },
    { scale: 1, opacity: 1, duration: 1.85, ease: 'power3.out', immediateRender: false },
    0,
  )
  .fromTo(
    '.glass',
    { rotation: -9, scale: 1.115 },
    {
      rotation: 0,
      scale: 1,
      duration: duration * 0.89,
      ease: 'power3.out',
      immediateRender: false,
    },
    0,
  )
  .fromTo(
    '.dial',
    { rotation: -18 },
    { rotation: 12, duration: duration * 0.74, ease: 'power2.inOut', immediateRender: false },
    0,
  )
  .fromTo(
    '.cursor',
    { rotation: 28 },
    { rotation: -32, duration: duration * 0.6, ease: 'power3.inOut', immediateRender: false },
    0,
  )
  .fromTo(
    '.inner',
    { rotation: -66, scale: 1.16 },
    { rotation: 75, scale: 1, duration, ease: 'power2.inOut', immediateRender: false },
    0,
  )
  .to('.meter i', { scaleX: 1, duration, ease: 'none' }, 0);

const focus = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } });
focus
  .to('.specimen', { scale: 1.22, rotation: 11, duration: 1.68 }, 0)
  .to('.amber', { opacity: 1, duration: 0.95, ease: 'power2.inOut' }, 0)
  .fromTo(
    '.hidden-field',
    { rotation: -23, scale: 0.48, opacity: 0 },
    { rotation: 0, scale: 0.935, opacity: 1, duration: 1.31 },
    0.52,
  )
  .to('.scale', { rotation: 56, scale: 1.045, duration: 1.54 }, 0);
focusButton.onclick = () => {
  focused = !focused;
  focusButton.setAttribute('aria-pressed', String(focused));
  focusButton.setAttribute('aria-label', focused ? 'Release focus' : 'Focus illustration');
  focusButton.querySelector('span')!.textContent = focused ? 'Release' : 'Focus';
  if (!allowed()) focus.pause().progress(+focused);
  else if (focused) focus.play();
  else focus.reverse();
};
let tilt: gsap.core.Tween | undefined;
if (!constrained && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  function follow(x: number, y: number) {
    if (!allowed() || inactive() || !onScreen) return;
    tilt?.kill();
    tilt = gsap.to('.optics', { x, y, duration: 0.72, ease: 'power3.out' });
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
    gsap.set('.optics', { x: 0, y: 0 });
    gsap.getTweensOf('dialog,#result').forEach((t) => t.progress(1));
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

function arrive(panel: HTMLElement) {
  if (allowed())
    gsap.fromTo(
      panel,
      { scale: 0.982, y: 12 },
      {
        scale: 1,
        y: 0,
        ease: 'power3.out',
        duration: 0.38,
        overwrite: true,
        clearProps: 'transform',
      },
    );
}
for (const trigger of document.querySelectorAll<HTMLButtonElement>('[data-panel]')) {
  trigger.onclick = () => {
    const dialog = select<HTMLDialogElement>('#' + trigger.dataset.panel);
    dialog.showModal();
    sync();
    arrive(dialog);
  };
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector<HTMLButtonElement>('.close')!.onclick = () => dialog.close();
  dialog.onclose = () => {
    gsap.killTweensOf(dialog);
    sync();
  };
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  };
}
new MutationObserver(() => arrive(select('#result'))).observe(select('#state'), {
  childList: true,
});
