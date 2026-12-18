import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './waitlist';

gsap.registerPlugin(ScrollTrigger);

const select = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document) =>
  scope.querySelector<T>(selector);
const selectAll = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document) =>
  Array.from(scope.querySelectorAll<T>(selector));

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
let motionPaused = reduce.matches;
let suspended = false;
let scrollMotionReady = false;
let refreshField = () => {};

const hasOpenDialog = () => Boolean(document.querySelector('dialog[open]'));
const canAnimate = () => !motionPaused && !suspended && !document.hidden;
const fieldIsActive = () => canAnimate() && !hasOpenDialog() && heroIsVisible();

// The hero is a simulation, not a live security feed. It is intentionally decorative.
let heroVisible = true;
function heroIsVisible() {
  return heroVisible;
}

type FieldNode = { x: number; y: number; vx: number; vy: number; radius: number };

function initSignalField() {
  const canvas = select<HTMLCanvasElement>('[data-signal-canvas]');
  const field = canvas?.closest<HTMLElement>('.signal-field');
  const context = canvas?.getContext('2d');
  if (!canvas || !field || !context) return () => {};
  const ctx = context;
  const hero = select<HTMLElement>('#overview');
  const pointer = { x: 0, y: 0, active: false };
  let width = 1;
  let height = 1;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;
  let seed = 754;
  let nodes: FieldNode[] = [];

  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

  function makeNodes() {
    const count = width < 520 ? 22 : 38;
    nodes = Array.from({ length: count }, () => ({
      x: random() * width,
      y: random() * height,
      vx: (random() - 0.5) * 0.16,
      vy: (random() - 0.5) * 0.16,
      radius: 1.2 + random() * 2.2,
    }));
  }

  function resize() {
    const rect = field!.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(width * ratio);
    canvas!.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    makeNodes();
  }

  function draw(timestamp: number, animate: boolean) {
    const delta = animate ? Math.min(2, Math.max(0.25, (timestamp - lastTime) / 16.667 || 1)) : 0;
    if (animate) {
      elapsed += delta / 60;
      lastTime = timestamp;
    } else {
      lastTime = 0;
    }
    ctx.clearRect(0, 0, width, height);

    if (animate) {
      for (const node of nodes) {
        node.x += node.vx * delta;
        node.y += node.vy * delta;
        if (pointer.active) {
          const dx = node.x - pointer.x;
          const dy = node.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < 105) {
            const force = ((105 - distance) / 105) * 0.7 * delta;
            node.x += (dx / distance) * force;
            node.y += (dy / distance) * force;
          }
        }
        if (node.x < -12) node.x = width + 12;
        if (node.x > width + 12) node.x = -12;
        if (node.y < -12) node.y = height + 12;
        if (node.y > height + 12) node.y = -12;
      }
    }

    const linkDistance = Math.min(150, Math.max(90, width * 0.22));
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance >= linkDistance) continue;
        const alpha = (1 - distance / linkDistance) * 0.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(199, 247, 91, ${alpha})`;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = i % 4 === 0 ? '#c7f75b' : 'rgba(240, 245, 233, .78)';
      ctx.fill();
      if (i % 5 === 0) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 7, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(199, 247, 91, .25)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    const centerX = width * 0.5;
    const centerY = height * 0.5;
    const radius = Math.min(width, height) * 0.24;
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(elapsed * 0.12);
    ctx.setLineDash([2, 11]);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(199, 247, 91, .2)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function loop(timestamp: number) {
    frame = 0;
    if (!fieldIsActive()) {
      draw(timestamp, false);
      return;
    }
    draw(timestamp, true);
    frame = requestAnimationFrame(loop);
  }

  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    resize();
    draw(0, false);
    if (fieldIsActive()) frame = requestAnimationFrame(loop);
  }

  hero?.addEventListener('pointermove', (event) => {
    const rect = field.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = pointer.x >= 0 && pointer.x <= rect.width && pointer.y >= 0 && pointer.y <= rect.height;
  });
  hero?.addEventListener('pointerleave', () => (pointer.active = false));

  const observer = new IntersectionObserver(
    (entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
      refresh();
    },
    { threshold: 0 },
  );
  if (hero) observer.observe(hero);
  const resizeObserver = new ResizeObserver(refresh);
  resizeObserver.observe(field);
  document.addEventListener('visibilitychange', refresh);
  refresh();
  return refresh;
}

refreshField = initSignalField();

// Native navigation and dialogs remain usable without the motion layer.
const header = select<HTMLElement>('[data-site-header]');
const menuButton = select<HTMLButtonElement>('.menu-toggle');
const mainNav = select<HTMLElement>('#main-nav');
function closeMenu() {
  if (!header || !menuButton) return;
  header.dataset.navOpen = 'false';
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}
menuButton?.addEventListener('click', () => {
  const open = header?.dataset.navOpen !== 'true';
  if (header) header.dataset.navOpen = String(open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
mainNav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

function updateHeader() {
  if (header) header.dataset.scrolled = String(window.scrollY > 24);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

function animatePanel(panel: HTMLElement) {
  if (!canAnimate() || reduce.matches) return;
  gsap.fromTo(
    panel,
    { opacity: 0, y: 16, scale: 0.98 },
    { opacity: 1, y: 0, scale: 1, duration: 0.36, ease: 'power3.out', clearProps: 'transform,opacity' },
  );
}

for (const trigger of selectAll<HTMLButtonElement>('[data-panel]')) {
  trigger.addEventListener('click', () => {
    const dialog = document.getElementById(trigger.dataset.panel || '');
    if (dialog instanceof HTMLDialogElement && !dialog.open) {
      dialog.showModal();
      animatePanel(dialog);
    }
  });
}
for (const dialog of selectAll<HTMLDialogElement>('dialog')) {
  dialog.querySelector<HTMLButtonElement>('.close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  });
  dialog.addEventListener('close', () => gsap.killTweensOf(dialog));
}

const result = document.getElementById('result');
const resultState = document.getElementById('state');
if (result && resultState) {
  new MutationObserver(() => {
    if (!result.hidden) animatePanel(result);
  }).observe(resultState, { childList: true });
}

// Scroll-linked research chapters. The content stays in normal document flow.
const storyVisual = select<HTMLElement>('[data-story-visual]');
const chapters = selectAll<HTMLElement>('[data-chapter]');
const storyLinks = selectAll<HTMLAnchorElement>('[data-story-link]');
const visualTitle = select<HTMLElement>('[data-story-visual] [data-visual-title]');
const visualCaption = select<HTMLElement>('[data-story-visual] [data-visual-caption]');
const visualIndex = select<HTMLElement>('[data-story-visual] [data-visual-index]');
function setStoryActive(index: number) {
  const chapter = chapters[index];
  if (!chapter || !storyVisual) return;
  storyVisual.dataset.active = String(index);
  if (visualTitle) visualTitle.textContent = chapter.dataset.visualTitle || '';
  if (visualCaption) visualCaption.textContent = chapter.dataset.visualCaption || '';
  if (visualIndex) visualIndex.textContent = `0${index + 1} / 03`;
  storyLinks.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
}
if (chapters.length) {
  const storyObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const index = Number((entry.target as HTMLElement).dataset.chapter);
        setStoryActive(index);
      }
    },
    { rootMargin: '-32% 0px -32% 0px', threshold: 0 },
  );
  chapters.forEach((chapter) => storyObserver.observe(chapter));
  storyLinks.forEach((link) =>
    link.addEventListener('click', () => setStoryActive(Number(link.dataset.storyLink))),
  );
  setStoryActive(0);
}

// Architectural specimen viewer.
const specimen = select<HTMLElement>('[data-specimen]');
if (specimen) {
  const images = selectAll<HTMLElement>('[data-specimen-image]', specimen);
  const triggers = selectAll<HTMLButtonElement>('[data-specimen-trigger]', specimen);
  const stage = select<HTMLElement>('[data-specimen-stage]', specimen);
  const caption = select<HTMLElement>('[data-specimen-caption]', specimen);
  const number = select<HTMLElement>('[data-specimen-number]', specimen);
  const reticle = select<HTMLElement>('.specimen-reticle span', specimen);
  let current = 0;
  function showSpecimen(index: number) {
    current = (index + images.length) % images.length;
    images.forEach((image, i) => image.classList.toggle('current', i === current));
    triggers.forEach((trigger, i) => trigger.setAttribute('aria-pressed', String(i === current)));
    const image = images[current];
    if (stage) stage.setAttribute('aria-label', image.dataset.studyAlt || '');
    if (caption) caption.textContent = image.dataset.studyCaption || '';
    if (number) number.textContent = `0${current + 1} / 03`;
    if (reticle) reticle.textContent = `FORM / 0${current + 1}`;
  }
  triggers.forEach((trigger) =>
    trigger.addEventListener('click', () => showSpecimen(Number(trigger.dataset.specimenTrigger))),
  );
  select<HTMLButtonElement>('[data-specimen-prev]', specimen)?.addEventListener('click', () => showSpecimen(current - 1));
  select<HTMLButtonElement>('[data-specimen-next]', specimen)?.addEventListener('click', () => showSpecimen(current + 1));
  specimen.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showSpecimen(current - 1);
    if (event.key === 'ArrowRight') showSpecimen(current + 1);
  });
}

// Tactile cards are an enhancement only; all content remains readable without a pointer.
if (finePointer.matches && !reduce.matches) {
  for (const card of selectAll<HTMLElement>('[data-tilt]')) {
    card.addEventListener('pointermove', (event) => {
      if (!canAnimate()) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--spotlight-x', `${x * 100}%`);
      card.style.setProperty('--spotlight-y', `${y * 100}%`);
      gsap.to(card, {
        rotateY: (x - 0.5) * 5,
        rotateX: (0.5 - y) * 5,
        transformPerspective: 900,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: true,
      });
    });
    card.addEventListener('pointerleave', () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'power3.out', overwrite: true });
    });
  }
}

// GSAP is used only when the visitor has not requested reduced motion.
if (!reduce.matches) {
  gsap.fromTo(
    '.hero-reveal',
    { y: 34, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity' },
  );
  gsap.fromTo(
    '.field-map',
    { scale: 1.08, opacity: 0 },
    { scale: 1, opacity: 0.82, duration: 1.8, ease: 'power3.out', clearProps: 'transform' },
  );
  for (const item of selectAll<HTMLElement>('.reveal-on-scroll')) {
    gsap.fromTo(
      item,
      { y: 36, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: item, start: 'top 88%', once: true },
      },
    );
  }
  gsap.fromTo(
    '.perspective-word',
    { opacity: 0.45 },
    {
      opacity: 1,
      stagger: 0.045,
      ease: 'none',
      scrollTrigger: {
        trigger: '.perspective-statement',
        start: 'top 78%',
        end: 'bottom 42%',
        scrub: 0.5,
      },
    },
  );
  gsap.to('.signal-field', {
    yPercent: 8,
    ease: 'none',
    scrollTrigger: { trigger: '#overview', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.fromTo(
    '[data-story-progress]',
    { scaleX: 1 / 3 },
    {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: '.research-layout', start: 'top 65%', end: 'bottom 65%', scrub: true },
    },
  );
  gsap.to('.specimen-stage img', {
    scale: 1.08,
    yPercent: 3,
    ease: 'none',
    scrollTrigger: { trigger: '.specimen-stage', start: 'top bottom', end: 'bottom top', scrub: true },
  });
  scrollMotionReady = true;
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

function syncMotion() {
  root.classList.toggle('motion-ready', scrollMotionReady && !motionPaused);
  root.classList.toggle('motion-paused', motionPaused);
  const button = select<HTMLButtonElement>('#motion-toggle');
  button?.setAttribute('aria-label', motionPaused ? 'Play motion' : 'Pause motion');
  const label = button?.querySelector('span');
  if (label) label.textContent = motionPaused ? 'Play motion' : 'Pause motion';
  if (motionPaused || suspended || document.hidden) gsap.globalTimeline.pause();
  else gsap.globalTimeline.resume();
  refreshField();
}

select<HTMLButtonElement>('#motion-toggle')?.addEventListener('click', () => {
  motionPaused = !motionPaused;
  syncMotion();
});
reduce.addEventListener('change', () => {
  motionPaused = reduce.matches;
  syncMotion();
});
document.addEventListener('visibilitychange', syncMotion);
window.addEventListener('pagehide', () => {
  suspended = true;
  syncMotion();
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    suspended = false;
    syncMotion();
  }
});
syncMotion();
