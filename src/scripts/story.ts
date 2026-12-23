import { gsap } from 'gsap';
import { field } from './geometry';

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

// Only the scroll rail sticks. Text, fragment links and the scroll position belong to the browser.
export function story() {
  const root = document.documentElement;
  const hero = document.querySelector<HTMLElement>('#overview');
  const stage = document.querySelector<HTMLElement>('#story .stage');
  const canvas = stage?.querySelector('canvas');
  const question = document.querySelector<HTMLElement>('.premise h2');
  const chapters = Array.from(document.querySelectorAll<HTMLElement>('#story .chapter'));
  const links = Array.from(stage?.querySelectorAll('a') ?? []);
  const captions = Array.from(stage?.querySelectorAll('.caption span') ?? []);
  if (
    !hero ||
    !stage ||
    !canvas ||
    !question ||
    chapters.length !== 4 ||
    links.length !== chapters.length ||
    captions.length !== chapters.length
  ) {
    // A partial story should still leave the semantic chapters readable.
    root.classList.add('static-story');
    document.querySelectorAll('.study').forEach((el) => el.classList.add('ready'));
    return { setState() {}, dispose() {} };
  }
  const portrait = matchMedia('(max-width:720px),(max-width:1024px) and (max-aspect-ratio:9/10)');
  const compact = matchMedia('(max-height:570px), (max-height:33rem)');
  let renderer: ReturnType<typeof field> | undefined;
  let lost = false;
  let enabled = false,
    blocked = false,
    preferenceOn = false,
    frame = 0,
    active = -1;
  let lastPose = -1,
    lastLead = -1;
  const intro = gsap
    .timeline({ paused: true })
    .fromTo(
      '.instrument .vernier',
      { rotation: 0 },
      { rotation: 42, ease: 'none', duration: 1, immediateRender: false },
      0,
    )
    .fromTo(
      '.instrument .lens',
      { scale: 1 },
      { scale: 1.18, duration: 1, ease: 'power1.in', immediateRender: false },
      0,
    )
    .fromTo(
      '.instrument .glass',
      { opacity: 1 },
      { opacity: 0.38, duration: 0.65, ease: 'power1.in', immediateRender: false },
      0,
    )
    .fromTo(
      '.instrument .handoff',
      { opacity: 0, scale: 0.58, rotation: -42 },
      {
        opacity: 1,
        rotation: 0,
        scale: 1.2,
        duration: 0.76,
        ease: 'power1.out',
        immediateRender: false,
      },
      0.04,
    )
    .fromTo(
      '.instrument .optics',
      { opacity: 1 },
      { opacity: 0.24, duration: 0.6, ease: 'power1.in', immediateRender: false },
      0.4,
    )
    .fromTo(
      question,
      { opacity: 0.73, yPercent: 18 },
      { opacity: 1, yPercent: 0, duration: 0.45, immediateRender: false, ease: 'power1.out' },
      0.55,
    );
  const motion = chapters.map((chapter) =>
    gsap.fromTo(
      chapter.querySelector('.chapter-copy'),
      { yPercent: 12, opacity: 0.93 },
      {
        yPercent: 0,
        opacity: 1,
        paused: true,
        immediateRender: false,
        ease: 'power2.out',
        duration: 1,
      },
    ),
  );
  function release() {
    renderer?.dispose();
    renderer = undefined;
    lastPose = -1;
  }
  // Mobile browser chrome can trigger many height-only resize events.
  // Retain the buffer when its physical raster dimensions stay the same.
  const rasterWidth = () =>
    portrait.matches
      ? innerWidth <= 510
        ? 708
        : 960
      : navigator.hardwareConcurrency <= 4
        ? 960
        : 1200;
  const draw = () => {
    frame = 0;
    if (!enabled || blocked) return;
    const mobile = portrait.matches;
    const rect = hero.getBoundingClientRect();
    const lead = clamp(-rect.top / (rect.height * 0.95));
    if (lastLead !== lead) {
      intro.progress(lead);
      lastLead = lead;
    }
    const bounds = stage.getBoundingClientRect();
    if (
      bounds.bottom <= 0 ||
      bounds.top >= innerHeight + 270 ||
      (lead === 0 && bounds.top >= innerHeight)
    ) {
      if (bounds.bottom < -innerHeight || bounds.top > 2 * innerHeight) release();
      return;
    }
    if (!renderer) {
      renderer = field(canvas, rasterWidth(), () => {
        lastPose = -1;
        schedule();
      });
    }
    // Once a visitor has left the opening, fetch the first exposure just ahead
    // of the viewport. No draw or onward requests until the stage itself enters.
    if (bounds.top >= innerHeight) {
      renderer.prepare();
      return;
    }
    const center = mobile
      ? bounds.height + (innerHeight - bounds.height) * 0.43
      : bounds.height * 0.5;
    const boxes = chapters.map((el) => el.getBoundingClientRect());
    const positions = boxes.map((box, i) => {
      const mid = box.top + box.height / 2;
      const amount = clamp(1 - (mid - center) / (0.76 * box.height));
      if (motion[i].progress() !== amount) motion[i].progress(amount);
      return mid;
    });
    let place = 0;
    for (let i = 1; i < positions.length; i++) {
      place += clamp((center - positions[i - 1]) / (positions[i] - positions[i - 1]));
    }
    const nearest = Math.round(place);
    if (nearest !== active) {
      links.forEach((a, i) => {
        if (i === nearest) a.setAttribute('aria-current', 'step');
        else a.removeAttribute('aria-current');
        captions[i].classList.toggle('active', i === nearest);
      });
      active = nearest;
    }
    // Brief clear holds around each text center. The marker travels along the revealed path.
    const idx = Math.floor(place);
    const entry = smooth(clamp(bounds.top / (innerHeight * 0.61)));
    const pose = idx + smooth(clamp((place - idx - 0.17) / 0.66)) - entry;
    const steps = mobile ? 62 : navigator.hardwareConcurrency <= 4 ? 78 : 120;
    const local = (center - positions[nearest]) / boxes[nearest].height;
    const travel = smooth(clamp(0.55 + local * 1.65));
    const sample = Math.round((pose + 1) * steps) * 1000 + Math.round(travel * steps);
    if (sample === lastPose) return;
    lastPose = sample;
    renderer.render(pose, travel);
  };
  function schedule() {
    if (!enabled || blocked || frame) return;
    frame = requestAnimationFrame(draw);
  }
  function cancel() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  const resize = () => {
    if (renderer && rasterWidth() !== canvas.width) release();
    setState(preferenceOn, blocked);
  };
  const setState = (preference: boolean, pause: boolean) => {
    if (!attached && pause) return;
    if (!attached) attach();
    preferenceOn = preference;
    const run = preference && !lost && !compact.matches && !!canvas.getContext('2d');
    blocked = pause;
    if (!run || pause) cancel();
    if (enabled !== run || !root.matches('.story-on,.static-story')) {
      enabled = run;
      root.classList.toggle('story-on', enabled);
      root.classList.toggle('static-story', !enabled);
      if (enabled) {
        window.addEventListener('scroll', schedule, { passive: true });
      } else {
        window.removeEventListener('scroll', schedule);
        release();
        intro.progress(1);
        lastLead = -1;
        gsap.set([question, '.instrument .vernier', '.instrument .lens'], {
          clearProps: 'transform,opacity',
        });
        gsap.set('.instrument .optics,.instrument .glass', { clearProps: 'opacity' });
        gsap.set('.handoff', { clearProps: 'opacity,transform' });
        motion.forEach((t) => t.progress(1));
      }
    }
    schedule();
  };
  function contextChange(event: Event) {
    lost = event.type === 'contextlost';
    setState(preferenceOn, blocked);
  }
  const studies = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add('ready');
          studies.unobserve(entry.target);
        }
    },
    { rootMargin: '180px' },
  );
  let attached = false;
  function attach() {
    attached = true;
    document.querySelectorAll('.study:not(.ready)').forEach((el) => studies.observe(el));
    canvas?.addEventListener('contextlost', contextChange);
    canvas?.addEventListener('contextrestored', contextChange);
    window.addEventListener('resize', resize);
    compact.addEventListener('change', resize);
    portrait.addEventListener('change', resize);
    if (enabled) window.addEventListener('scroll', schedule, { passive: true });
  }
  // A cached page keeps its paused timelines and can reattach on pageshow.
  function dispose() {
    attached = false;
    cancel();
    release();
    studies.disconnect();
    canvas?.removeEventListener('contextlost', contextChange);
    canvas?.removeEventListener('contextrestored', contextChange);
    window.removeEventListener('resize', resize);
    compact.removeEventListener('change', resize);
    portrait.removeEventListener('change', resize);
    window.removeEventListener('scroll', schedule);
  }
  return { setState, dispose };
}
