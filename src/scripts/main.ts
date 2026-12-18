import { gsap } from 'gsap';
import { transform } from './geometry';
import { field } from './field';
import './waitlist';

document.documentElement.classList.add('js');

const select = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const button = select<HTMLButtonElement>('#motion');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const hero = select('#overview');
const figure = document.querySelector<SVGSVGElement>('.diagram')!;
const small = matchMedia('(max-width: 720px)');
const constrained = small.matches || navigator.hardwareConcurrency <= 4;
let stopped = reduce.matches;
let finished = false;
let onScreen = true;
let figureInView = false;
let suspended = false;
const hasDialog = () => !!document.querySelector('dialog[open]');
const inactive = () => suspended || document.hidden || hasDialog();
const allowed = () => !reduce.matches && !stopped;

// A single traversal. The plate, paths and text are visible without the timeline.
const traversal = gsap.timeline({
  paused: true,
  onComplete() {
    finished = true;
    button.setAttribute('aria-label', 'Replay motion');
  },
});
const duration = constrained ? 11 : 16;
const pulses = gsap.utils.toArray<SVGGElement>('.pulse');
const nodes = gsap.utils.toArray<SVGCircleElement>('.ripple');
if (navigator.hardwareConcurrency > 4) {
  traversal.fromTo(
    '.atlas',
    { scale: constrained ? 1.045 : 1.075 },
    { scale: 1, ease: 'power2.out', duration: duration * 0.8, immediateRender: false },
    0,
  );
}
traversal.to('.meter i', { scaleX: 1, duration, ease: 'none' }, 0);
const flight = constrained ? 1.46 : 2.1;
const burst = (node: number, time: number) => {
  traversal.fromTo(
    nodes[node],
    { attr: { r: 10 }, opacity: 0.96 },
    { attr: { r: 54 }, opacity: 0, ease: 'power2.out', duration: 1.18, immediateRender: false },
    time,
  );
};
const triggered = new Set<string>();
for (const pulse of pulses) {
  const { start, source, destination } = pulse.dataset;
  const at = Number(start) * (duration - flight - 1);
  if (!triggered.has(source!)) burst(Number(source), at);
  triggered.add(source!);
  triggered.add(destination!);
  traversal.to(
    pulse,
    { attr: { 'stroke-dashoffset': 15 }, duration: flight, ease: 'sine.inOut' },
    at,
  );
  burst(Number(destination), at + flight * 0.79);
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
      { y: 9, opacity: 0.63 },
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

let diagramMotion: gsap.core.Tween | undefined;
let revealed = false;
let reveal: gsap.core.Tween | undefined;
function sync() {
  const block = inactive();
  field.setPaused(block || stopped || reduce.matches);
  if (!finished) traversal.paused(block || stopped || !onScreen);
  if (intro.progress() < 1) intro.paused(block || stopped || !onScreen);
  if (diagramMotion && diagramMotion.progress() < 1) diagramMotion.paused(block || !figureInView);
  if (reveal && reveal.progress() < 1) reveal.paused(block || !figureInView);
}
function setStopped(value: boolean) {
  stopped = value;
  document.documentElement.classList.toggle('motion-enabled', allowed());
  if (stopped) {
    intro.progress(1);
    diagramMotion?.progress(1);
    reveal?.progress(1);
    gsap.getTweensOf('dialog,details p,#result').forEach((t) => t.progress(1));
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
    for (const entry of entries) {
      if (entry.target === hero) onScreen = entry.intersectionRatio >= 0.01;
      else {
        figureInView = entry.intersectionRatio >= 0.01;
        if (!revealed && figureInView) {
          revealed = true;
          if (allowed())
            reveal = gsap.fromTo(
              '.diagram g circle',
              { opacity: 0.21 },
              {
                opacity: 1,
                duration: 0.56,
                stagger: 0.014,
                clearProps: 'opacity',
                ease: 'power2.out',
              },
            );
        }
      }
    }
    sync();
  },
  { threshold: [0, 0.01] },
);
function watch() {
  onScreen = hero.getBoundingClientRect().bottom > 0;
  observer.observe(hero);
  observer.observe(figure);
}
watch();
setStopped(stopped);
document.addEventListener('visibilitychange', sync);
window.addEventListener('pagehide', () => {
  suspended = true;
  observer.disconnect();
  sync();
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    suspended = false;
    watch();
    sync();
  }
});

// Native disclosures stay usable if scripting is unavailable.
const circles = gsap.utils.toArray<SVGCircleElement>('.diagram g circle');
const topics = gsap.utils.toArray<HTMLDetailsElement>('details');
topics.forEach((topic, i) => {
  topic.addEventListener('toggle', () => {
    if (!topic.open) return;
    diagramMotion?.kill();
    const matrix = (index: number) => transform(index, i);
    if (!allowed() || !figureInView) {
      circles.forEach((circle, k) => circle.setAttribute('transform', matrix(k)));
      return;
    }
    diagramMotion = gsap.to(circles, {
      attr: { transform: matrix },
      duration: 0.72,
      ease: 'power3.inOut',
      stagger: 0.004,
    });
    gsap.fromTo(
      topic.querySelector('p'),
      { opacity: 0.35, y: 6 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
        overwrite: true,
      },
    );
  });
});
function arrive(panel: HTMLElement) {
  if (allowed())
    gsap.fromTo(
      panel,
      { opacity: 0.48, y: 12 },
      {
        opacity: 1,
        y: 0,
        ease: 'power3.out',
        duration: 0.38,
        overwrite: true,
        clearProps: 'opacity,transform',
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

// Scroll progress is intentionally quiet: it gives the long page a sense of
// forward movement without turning the reading experience into a game.
const progress = document.querySelector<HTMLElement>('.scroll-progress i');
const manifesto = document.querySelector<HTMLElement>('#manifesto');
const rule = document.querySelector<HTMLElement>('.manifesto-rule i');
const access = document.querySelector<HTMLElement>('.access-orbit');
const revealItems = document.querySelectorAll<HTMLElement>('[data-reveal]');
const clamp = (value: number) => Math.max(0, Math.min(1, value));
let scrollQueued = false;
function updateScroll() {
  scrollQueued = false;
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress?.style.setProperty('transform', `scaleX(${clamp(scrollY / Math.max(distance, 1))})`);
  if (manifesto && rule) {
    const rect = manifesto.getBoundingClientRect();
    const amount = clamp((innerHeight - rect.top) / (innerHeight + rect.height));
    rule.style.transform = `scaleX(${0.18 + amount * 0.82})`;
  }
  if (access) {
    const rect = access.parentElement!.getBoundingClientRect();
    const amount = clamp((innerHeight - rect.top) / (innerHeight + rect.height));
    access.style.setProperty('--orbit-turn', `${(amount - 0.5) * 32}deg`);
  }
  // A direct anchor jump can pass several sections without an intersection
  // callback. Reveal everything above the reading line as well as what enters.
  for (const item of revealItems) {
    if (item.getBoundingClientRect().top < innerHeight * 0.94) item.classList.add('is-visible');
  }
}
function queueScroll() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(updateScroll);
}
addEventListener('scroll', queueScroll, { passive: true });
addEventListener('resize', queueScroll);
updateScroll();

if (reduce.matches) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  const reveals = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        reveals.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -7% 0px' },
  );
  revealItems.forEach((item) => reveals.observe(item));
}
reduce.addEventListener('change', () => {
  if (reduce.matches) revealItems.forEach((item) => item.classList.add('is-visible'));
});
