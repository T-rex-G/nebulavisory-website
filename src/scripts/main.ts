import { createAperture, type Aperture } from './aperture';
import './waitlist';

document.documentElement.classList.add('js');

const select = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const hero = select<HTMLElement>('#overview');
const research = select<HTMLElement>('#research');
const canvas = document.querySelector<HTMLCanvasElement>('#aperture-canvas');
const aperture: Aperture = canvas
  ? createAperture(canvas)
  : { active: false, setScroll: () => {}, setPaused: () => {} };
const motionButton = select<HTMLButtonElement>('#motion');
const header = select<HTMLElement>('[data-header]');
const progressBar = document.querySelector<HTMLElement>('.scroll-progress i');
const revealItems = document.querySelectorAll<HTMLElement>('[data-reveal]');
const panels = document.querySelectorAll<HTMLElement>('.research-panel');
const researchCurrent = document.querySelector<HTMLElement>('[data-research-current]');
const researchDots = document.querySelectorAll<HTMLElement>('.research-dots i');
const clamp = (value: number) => Math.max(0, Math.min(1, value));
let stopped = reduce.matches;
let scrollQueued = false;
let reveals: IntersectionObserver | undefined;

const hasModal = () => !!document.querySelector('dialog[open]');
function syncMotion() {
  const menu = document.querySelector<HTMLElement>('#mobile-menu');
  const modalOpen = hasModal() || (menu ? !menu.hidden : false);
  aperture.setPaused(stopped || reduce.matches || document.hidden || modalOpen);
  document.documentElement.classList.toggle('motion-paused', stopped || reduce.matches);
  motionButton.disabled = reduce.matches;
  motionButton.title = reduce.matches ? 'Motion is reduced by your system preference' : '';
  motionButton.setAttribute(
    'aria-label',
    reduce.matches ? 'Motion reduced by system' : stopped ? 'Play motion' : 'Pause motion',
  );
}

function setChapter(index: number) {
  const safe = Math.max(0, Math.min(panels.length - 1, index));
  if (researchCurrent) researchCurrent.textContent = `0${safe + 1} / 04`;
  researchDots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === safe));
  panels.forEach((panel, panelIndex) => panel.classList.toggle('is-active', panelIndex === safe));
}

function updateResearch() {
  if (!panels.length) return;
  const center = innerHeight * 0.45;
  let closest = 0;
  let distance = Number.POSITIVE_INFINITY;
  panels.forEach((panel, index) => {
    const rect = panel.getBoundingClientRect();
    const nextDistance = Math.abs(rect.top + rect.height / 2 - center);
    if (nextDistance < distance) {
      closest = index;
      distance = nextDistance;
    }
  });
  // Only change the counter while the method is near the reading viewport.
  const rect = research.getBoundingClientRect();
  if (rect.bottom > 0 && rect.top < innerHeight) setChapter(closest);
}

function updateScroll() {
  scrollQueued = false;
  const distance = document.documentElement.scrollHeight - innerHeight;
  progressBar?.style.setProperty('transform', `scaleX(${clamp(scrollY / Math.max(distance, 1))})`);
  header.classList.toggle('is-scrolled', scrollY > 24);
  aperture.setScroll(clamp(scrollY / Math.max(hero.offsetHeight, 1)));
  for (const item of revealItems) {
    if (item.getBoundingClientRect().top < innerHeight * 0.96) item.classList.add('is-visible');
  }
  updateResearch();
}
function queueScroll() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(updateScroll);
}
addEventListener('scroll', queueScroll, { passive: true });
addEventListener('resize', queueScroll);

function showAllReveals() {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}
function observeReveals() {
  if (reduce.matches) {
    reveals?.disconnect();
    showAllReveals();
    return;
  }
  if (!reveals) {
    reveals = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          reveals?.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' },
    );
  }
  revealItems.forEach((item) => reveals?.observe(item));
}

setChapter(0);
updateScroll();
observeReveals();
syncMotion();

motionButton.addEventListener('click', () => {
  stopped = !stopped;
  syncMotion();
});
reduce.addEventListener('change', () => {
  stopped = reduce.matches;
  observeReveals();
  syncMotion();
});
document.addEventListener('visibilitychange', syncMotion);
addEventListener('pagehide', () => aperture.setPaused(true));
addEventListener('pageshow', syncMotion);

// Native anchors remain the fallback; smooth scrolling is only an enhancement.
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (event) => {
    if (anchor.classList.contains('skip-link')) return;
    const id = anchor.getAttribute('href')!;
    const target = document.querySelector<HTMLElement>(id);
    if (!target) return;
    event.preventDefault();
    closeMenu(false);
    target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
    try {
      history.pushState(null, '', id);
    } catch {
      // file:// previews can disallow history updates; scrolling still works.
    }
  });
});

// Mobile navigation is a disclosure with explicit focus and expanded state.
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

// Native dialogs retain focus trapping and Escape behavior.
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
