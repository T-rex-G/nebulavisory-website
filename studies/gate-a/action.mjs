// Keep independent prose and native links working before any graphics initialize.
const one = (selector) => document.querySelector(selector);
const directory = one('.directory');
const hero = one('.hero');
const tune = one('.tune');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const story = one('.story');
const plate = one('.plate');
const steps = [...story.querySelectorAll('article')];
const controls = [...story.querySelectorAll('.switches button')];
const narrow = matchMedia('(max-width:800px)');
let awake, loss, render, stopOrb, stopScene, frame, watching, pending;

function showStep(index) {
  if (story.dataset.step !== String(index)) {
    story.dataset.step = String(index);
    render?.(index);
  }
  controls.forEach((control, i) => {
    control.setAttribute('aria-pressed', String(index === i));
    steps[i].classList.toggle('active', i === index);
  });
}
function sync() {
  frame = 0;
  if (document.hidden) return;
  const bounds = story.getBoundingClientRect();
  if (bounds.top < innerHeight && bounds.bottom > 0 && story.classList.contains('live')) {
    const line = narrow.matches ? plate.offsetHeight + innerHeight * 0.16 : innerHeight * 0.52;
    const step = steps.findLastIndex((s) => s.getBoundingClientRect().top <= line);
    showStep(Math.max(0, step));
  }
  if (!reduced.matches && scrollY < hero.offsetHeight + 110) {
    hero.style.setProperty('--y', scrollY * 0.1 + 'px');
    hero.style.setProperty('--mag', 1 + Math.min(0.28, scrollY * 0.00038));
    hero.style.setProperty('--tilt', Math.min(23, scrollY * 0.048) + 'deg');
  }
}
function schedule() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(sync);
}
function layout() {
  const allow =
    !reduced.matches &&
    innerHeight > 540 &&
    plate.offsetHeight < innerHeight * (narrow.matches ? 0.62 : 0.91);
  story.classList.toggle('live', allow);
  one('.switches').hidden = !allow;
  if (!allow) showStep(0);
  if (reduced.matches) hero.removeAttribute('style');
  schedule();
}
function visit(i) {
  const y = steps[i].getBoundingClientRect().top + scrollY;
  const offset = narrow.matches
    ? plate.offsetHeight
    : Math.max(0, (innerHeight - steps[i].offsetHeight) / 2);
  window.scrollTo({ top: y - offset, behavior: reduced.matches ? 'instant' : 'smooth' });
}
async function enhance(el, signal) {
  if (el.classList.contains('orb')) {
    const { mountOrb } = await import('./orb.mjs');
    if (!signal.aborted) stopOrb = mountOrb(el);
  } else if (!reduced.matches) {
    const { mount } = await import('./field.mjs');
    if (!signal.aborted && !reduced.matches) {
      const scene = mount(el);
      render = scene?.show;
      stopScene = scene?.stop;
      render?.(Number(story.dataset.step));
    }
  }
}
function boot() {
  if (awake) return;
  awake = true;
  loss = new AbortController();
  const { signal } = loss;
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal });
  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && directory.open) {
      directory.open = false;
      directory.querySelector('summary').focus();
    }
  });
  on(document, 'click', (e) => {
    if (!directory.contains(e.target) || e.target.closest('.directory a')) directory.open = false;
  });
  on(document, 'focusin', (e) => {
    if (!directory.contains(e.target)) directory.open = false;
  });
  tune.hidden = false;
  on(tune, 'click', () => {
    const on = hero.classList.toggle('calibrated');
    tune.setAttribute('aria-pressed', String(on));
    const tide = one('.tide');
    if (on && tide && !tide.querySelector(':scope > img')) {
      const img = new Image();
      img.alt = '';
      img.src = '/tide-turn.webp';
      img
        .decode()
        .then(() => {
          if (!signal.aborted) tide.append(img);
        })
        .catch(() => hero.classList.remove('calibrated'));
    }
  });
  on(document, 'visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  });
  on(reduced, 'change', () => {
    if (reduced.matches) {
      stopScene?.();
      render = stopScene = undefined;
    } else if (one('.terrain')) watching?.observe(one('.terrain'));
    layout();
  });
  controls.forEach((control, i) => on(control, 'click', () => visit(i)));
  on(window, 'scroll', schedule);
  on(window, 'resize', layout);
  on(window, 'hashchange', () => {
    const i = steps.findIndex((step) => location.hash === '#' + step.id);
    if (i >= 0 && story.classList.contains('live')) visit(i);
  });
  layout();
  document.fonts.ready.then(() => {
    if (!signal.aborted) layout();
  });
  if ('IntersectionObserver' in window) {
    watching = new IntersectionObserver(
      (items) =>
        items.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          watching.unobserve(target);
          enhance(target, signal).catch(() => {
            /* The still and explanations stay in place. */
          });
        }),
      { rootMargin: '200px' },
    );
    document.querySelectorAll('.orb,.terrain').forEach((el) => watching.observe(el));
  }
  pending = setTimeout(() => window.dispatchEvent(new Event('hashchange')), 0);
}
function sleep() {
  awake = false;
  clearTimeout(pending);
  loss.abort();
  cancelAnimationFrame(frame);
  frame = 0;
  watching?.disconnect();
  stopScene?.();
  stopOrb?.();
  render = stopScene = stopOrb = undefined;
}
window.addEventListener('pagehide', sleep);
window.addEventListener('pageshow', boot);
boot();
