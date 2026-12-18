import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createAperture, type Aperture } from './aperture';
import './waitlist';

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('js');

const select = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(pointer: fine)');
const hero = select<HTMLElement>('#overview');
const canvas = document.querySelector<HTMLCanvasElement>('#aperture-canvas');
const aperture: Aperture = canvas
  ? createAperture(canvas)
  : { active: false, setScroll: () => {}, setPaused: () => {} };
const motionButton = select<HTMLButtonElement>('#motion');
const header = select<HTMLElement>('[data-header]');
const progressBar = document.querySelector<HTMLElement>('.scroll-progress i');
const revealItems = document.querySelectorAll<HTMLElement>('[data-reveal]');
const clamp = (value: number) => Math.max(0, Math.min(1, value));
let stopped = reduce.matches;
let lenis: Lenis | undefined;
let lenisTick: ((time: number) => void) | undefined;
let scrollQueued = false;

const hasDialog = () => !!document.querySelector('dialog[open]');
function syncMotion() {
  const menu = document.querySelector<HTMLElement>('#mobile-menu');
  const modalOpen = hasDialog() || (menu ? !menu.hidden : false);
  aperture.setPaused(stopped || document.hidden || modalOpen);
  if (modalOpen) lenis?.stop();
  else lenis?.start();
  document.documentElement.classList.toggle('motion-paused', stopped || reduce.matches);
  motionButton.disabled = reduce.matches;
  motionButton.title = reduce.matches ? 'Motion is reduced by your system preference' : '';
  motionButton.setAttribute(
    'aria-label',
    reduce.matches ? 'Motion reduced by system' : stopped ? 'Play motion' : 'Pause motion',
  );
}

function createSmoothScroll() {
  if (reduce.matches || lenis) return;
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  lenisTick = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(lenisTick);
  gsap.ticker.lagSmoothing(0);
}
function destroySmoothScroll() {
  if (lenisTick) gsap.ticker.remove(lenisTick);
  lenisTick = undefined;
  lenis?.destroy();
  lenis = undefined;
}
createSmoothScroll();

function updateScroll() {
  scrollQueued = false;
  const distance = document.documentElement.scrollHeight - innerHeight;
  progressBar?.style.setProperty('transform', `scaleX(${clamp(scrollY / Math.max(distance, 1))})`);
  header.classList.toggle('is-scrolled', scrollY > 30);
  aperture.setScroll(clamp(scrollY / Math.max(hero.offsetHeight, 1)));
  // Direct anchor jumps can pass sections without an intersection callback.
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

// Content is visible by default. The class only hides it for the entrance
// choreography, and reduced-motion users receive the final state immediately.
if (reduce.matches) {
  document.body.classList.add('hero-ready');
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  requestAnimationFrame(() => document.body.classList.add('hero-ready'));
  gsap.fromTo(
    '.hero-eyebrow, .hero-lede, .hero-actions, .hero-hud',
    { opacity: 0, y: 18 },
    {
      opacity: 1,
      y: 0,
      duration: 0.85,
      stagger: 0.09,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
    },
  );
}
const reveals = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      reveals.unobserve(entry.target);
    }
  },
  { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
);
function observeReveals() {
  if (!reduce.matches) revealItems.forEach((item) => reveals.observe(item));
}
observeReveals();

// A single GSAP context owns scroll-linked motion. MatchMedia reverts pins and
// inline transforms when the viewport or motion preference changes.
const motion = gsap.matchMedia();
motion.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.to('.signal-path:not(.signal-path-secondary)', {
    strokeDashoffset: 0,
    duration: 2.2,
    ease: 'power2.inOut',
    scrollTrigger: { trigger: '.manifesto-visual', start: 'top 82%', once: true },
  });
  gsap.utils.toArray<HTMLElement>('.capability-card').forEach((card) => {
    const paths = card.querySelectorAll<SVGPathElement>('.card-path:not(.card-path-dim)');
    if (!paths.length) return;
    gsap.to(paths, {
      strokeDashoffset: 0,
      duration: 1.8,
      stagger: 0.12,
      ease: 'power2.inOut',
      scrollTrigger: { trigger: card, start: 'top 82%', once: true },
    });
  });
});

const researchPin = document.querySelector<HTMLElement>('[data-research-pin]');
const researchTrack = document.querySelector<HTMLElement>('[data-research-track]');
const researchCurrent = document.querySelector<HTMLElement>('[data-research-current]');
const researchDots = document.querySelectorAll<HTMLElement>('.research-dots i');
function setChapter(index: number) {
  const safe = Math.max(0, Math.min(3, index));
  if (researchCurrent) researchCurrent.textContent = `0${safe + 1} / 04`;
  researchDots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === safe));
  document.querySelectorAll<HTMLElement>('.research-panel').forEach((panel, panelIndex) => {
    panel.classList.toggle('is-active', panelIndex === safe);
  });
}
setChapter(0);
motion.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
  if (!researchPin || !researchTrack) return;
  const panels = gsap.utils.toArray<HTMLElement>('.research-panel');
  if (panels.length !== 4) return;
  gsap.set(panels, { opacity: 0, x: 60 });
  gsap.set(panels[0], { opacity: 1, x: 0 });
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: researchPin,
      pin: true,
      scrub: 1,
      end: () => `+=${innerHeight * 4}`,
      onUpdate: (self) => {
        // Switch at the midpoint of each crossfade, when the incoming panel
        // becomes visually dominant rather than at the start of the tween.
        const chapter = self.progress < 0.375 ? 0 : self.progress < 0.625 ? 1 : self.progress < 0.875 ? 2 : 3;
        setChapter(chapter);
      },
    },
  });
  panels.slice(1).forEach((panel, index) => {
    const step = index + 1;
    timeline.to(panels[index], { opacity: 0, x: -40, duration: 0.35, ease: 'power1.in' }, step);
    timeline.fromTo(
      panel,
      { opacity: 0, x: 40 },
      { opacity: 1, x: 0, duration: 0.65, ease: 'power1.out' },
      step + 0.35,
    );
  });
  return () => {
    timeline.scrollTrigger?.kill();
    timeline.kill();
    gsap.set(panels, { clearProps: 'opacity,transform' });
  };
});
// On small screens and with reduced motion the chamber is a normal vertical
// sequence. The desktop pinned deck owns chapter state exclusively above.
const chapterQuery = matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)');
const chapterObserver = new IntersectionObserver(
  (entries) => {
    if (!chapterQuery.matches) return;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const index = Number((entry.target as HTMLElement).dataset.chapter);
      if (Number.isFinite(index)) setChapter(index);
    }
  },
  { rootMargin: '-35% 0px -35% 0px', threshold: 0 },
);
document.querySelectorAll<HTMLElement>('.research-panel').forEach((panel) => chapterObserver.observe(panel));

motionButton.addEventListener('click', () => {
  stopped = !stopped;
  syncMotion();
});
reduce.addEventListener('change', () => {
  stopped = reduce.matches;
  if (reduce.matches) {
    destroySmoothScroll();
    reveals.disconnect();
    revealItems.forEach((item) => item.classList.add('is-visible'));
    document.body.classList.add('hero-ready');
  } else {
    createSmoothScroll();
    observeReveals();
  }
  // GSAP MatchMedia reverts and recreates its contexts for this query.
  requestAnimationFrame(() => ScrollTrigger.refresh());
  syncMotion();
});
document.addEventListener('visibilitychange', syncMotion);
addEventListener('pagehide', () => aperture.setPaused(true));
addEventListener('pageshow', syncMotion);

// Native anchor behavior remains the fallback; Lenis only enhances it.
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (event) => {
    // The skip link should perform the browser's native focus move.
    if (anchor.classList.contains('skip-link')) return;
    const id = anchor.getAttribute('href')!;
    const target = document.querySelector<HTMLElement>(id);
    if (!target) return;
    event.preventDefault();
    closeMenu(false);
    if (lenis) lenis.scrollTo(target, { offset: -70 });
    else target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
    try {
      history.pushState(null, '', id);
    } catch {
      // file:// preview URLs can disallow history updates; scrolling still works.
    }
  });
});

// Mobile navigation is a real disclosure, not a hidden desktop menu.
const menuButton = select<HTMLButtonElement>('.menu-toggle');
const mobileMenu = select<HTMLElement>('#mobile-menu');
function closeMenu(returnFocus = false) {
  if (mobileMenu.hidden) return;
  mobileMenu.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  document.body.classList.remove('menu-open');
  if (returnFocus) menuButton.focus();
  syncMotion();
}
menuButton.addEventListener('click', () => {
  const open = mobileMenu.hidden === true;
  mobileMenu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.classList.toggle('menu-open', open);
  if (open) mobileMenu.querySelector<HTMLAnchorElement>('a')?.focus();
  syncMotion();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !mobileMenu.hidden) closeMenu(true);
});

// Dialogs retain native focus trapping and Escape behavior.
for (const trigger of document.querySelectorAll<HTMLButtonElement>('[data-panel]')) {
  trigger.addEventListener('click', () => {
    closeMenu();
    const dialog = select<HTMLDialogElement>('#' + trigger.dataset.panel);
    if (!dialog.open) dialog.showModal();
    syncMotion();
  });
}
for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog')) {
  dialog.querySelector<HTMLButtonElement>('.close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', syncMotion);
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom
    ) dialog.close();
  });
}

// Fine-pointer accents are additive; the native cursor and touch behavior stay intact.
const cursor = document.querySelector<HTMLElement>('.cursor-ring');
if (cursor && finePointer.matches && !reduce.matches) {
  let cursorVisible = false;
  addEventListener('pointermove', (event) => {
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    if (!cursorVisible) {
      cursor.classList.add('is-visible');
      cursorVisible = true;
    }
    cursor.classList.toggle('is-active', !!(event.target as Element).closest('a, button, select, input'));
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-visible');
    cursorVisible = false;
  });
}
if (finePointer.matches && !reduce.matches) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => card.style.removeProperty('transform'));
  });
}

syncMotion();

// Keep pin measurements honest after fonts and the generated poster arrive.
document.fonts.ready.then(() => ScrollTrigger.refresh());
addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
